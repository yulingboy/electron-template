/**
 * IPC 装饰器系统
 * 提供基于装饰器的 IPC 处理器自动注册机制
 */

import { ipcMain, IpcMainInvokeEvent } from 'electron'
import { ipcHandler, IpcHandlerOptions } from './handler'
import { logger } from '../logger/logger'

/**
 * IPC 控制器元数据
 */
interface ControllerMetadata {
  prefix: string
  controllerName: string
  handlers: HandlerMetadata[]
}

/**
 * IPC 处理器元数据
 */
interface HandlerMetadata {
  channel: string
  methodName: string | symbol
  options?: IpcHandlerOptions
}

/**
 * 全局控制器注册表
 */
const controllerRegistry = new Map<any, ControllerMetadata>()

/**
 * 全局控制器类注册表（用于自动实例化）
 */
const controllerClassRegistry = new Set<new () => any>()

/**
 * 已注册的控制器实例（用于自动移除）
 */
const registeredInstances = new Set<any>()

/**
 * IPC 控制器装饰器
 * 标记一个类为 IPC 控制器
 * 自动使用控制器名称作为通道前缀
 * 
 * @example
 * ```typescript
 * @IpcController()
 * class SettingsController {
 *   @IpcHandler({ operation: '获取所有设置' })
 *   async getAllSettings() {
 *     // 自动生成 channel: settings:get-all-settings
 *     return settingsManager.getAllSettings()
 *   }
 * }
 * ```
 */
export function IpcController(): ClassDecorator {
  return function (target: any) {
    // 自动从类名提取前缀: SettingsController -> settings
    const className = target.name
    const prefix = className
      .replace(/Controller$/, '')
      .replace(/^([A-Z])/, (m: string) => m.toLowerCase())
      .replace(/([A-Z])/g, (m: string) => '-' + m.toLowerCase())
    
    const metadata: ControllerMetadata = {
      prefix,
      handlers: [],
      controllerName: className
    }
    
    // 获取已有的处理器元数据
    if (controllerRegistry.has(target.prototype)) {
      const existing = controllerRegistry.get(target.prototype)!
      metadata.handlers = existing.handlers
    }
    
    controllerRegistry.set(target.prototype, metadata)
    
    // 将控制器类添加到类注册表（用于自动注册）
    controllerClassRegistry.add(target)
    
    logger.info(`注册 IPC 控制器类: ${target.name} (前缀: ${prefix})`)
  }
}

/**
 * IPC 处理器装饰器
 * 将方法标记为 IPC 处理器,自动根据方法名生成 channel
 * 
 * @param options 处理器配置选项
 * 
 * @example
 * ```typescript
 * @IpcHandler({ operation: '获取所有设置' })
 * async getAllSettings() {
 *   // 自动生成 channel: settings:get-all-settings
 *   return settingsManager.getAllSettings()
 * }
 * ```
 */
export function IpcHandler(options?: IpcHandlerOptions): MethodDecorator {
  return function (target: any, propertyKey: string | symbol, descriptor: PropertyDescriptor) {
    // 获取或创建控制器元数据
    let metadata = controllerRegistry.get(target)
    if (!metadata) {
      // 如果还没有元数据,创建一个临时的,等 @IpcController 执行时会更新
      metadata = { prefix: '', controllerName: '', handlers: [] }
      controllerRegistry.set(target, metadata)
    }
    
    // 自动生成 channel: 直接使用方法名(保持驼峰)
    // getAllSettings -> getAllSettings
    const methodName = String(propertyKey)
    const channel = methodName
    
    // 添加处理器元数据
    metadata.handlers.push({
      channel,
      methodName: propertyKey,
      options
    })
    
    return descriptor
  }
}

/**
 * 注册控制器实例的所有 IPC 处理器
 * 
 * @param instance 控制器实例
 * 
 * @example
 * ```typescript
 * const settingsController = new SettingsController()
 * registerController(settingsController)
 * ```
 */
export function registerController(instance: any): void {
  const metadata = controllerRegistry.get(Object.getPrototypeOf(instance))
  
  if (!metadata) {
    logger.warn(`未找到控制器元数据: ${instance.constructor.name}`)
    return
  }
  
  const prefix = metadata.prefix
  let registeredCount = 0
  
  for (const handler of metadata.handlers) {
    const channel = prefix ? `${prefix}:${handler.channel}` : handler.channel
    const method = instance[handler.methodName]
    
    if (typeof method !== 'function') {
      logger.error(`处理器方法不存在: ${String(handler.methodName)}`)
      continue
    }
    
    // 包装方法以保持 this 上下文
    const wrappedMethod = async (event: IpcMainInvokeEvent, ...args: any[]) => {
      return method.call(instance, event, ...args)
    }
    
    // 根据 IPC 类型注册不同的处理方式
    const ipcType = handler.options?.type || 'invoke'
    
    switch (ipcType) {
      case 'invoke':
        // 双向通信: handle/invoke 模式
        ipcMain.handle(channel, ipcHandler(wrappedMethod, handler.options))
        break
        
      case 'send':
      case 'on':
        // 单向通信: on/send 模式
        ipcMain.on(channel, async (event, ...args) => {
          try {
            await method.call(instance, event, ...args)
            if (handler.options?.logSuccess) {
              logger.info(`${handler.options.operation || channel} 执行成功`)
            }
          } catch (error) {
            if (handler.options?.logError !== false) {
              logger.error(`${handler.options?.operation || channel} 执行失败:`, error)
            }
          }
        })
        break
        
      default:
        logger.warn(`未知的 IPC 类型: ${ipcType}`)
    }
    
    registeredCount++
  }
  
  // 记录已注册的实例
  registeredInstances.add(instance)
  
  logger.info(
    `已注册 ${instance.constructor.name} 的 ${registeredCount} 个 IPC 处理器${prefix ? ` (前缀: ${prefix})` : ''}`
  )
}

/**
 * 批量注册多个控制器实例
 * 
 * @param controllers 控制器实例数组
 * 
 * @example
 * ```typescript
 * registerControllers([
 *   new SettingsController(),
 *   new WindowController(),
 *   new TrayController()
 * ])
 * ```
 */
export function registerControllers(controllers: any[]): void {
  logger.info(`开始注册 ${controllers.length} 个 IPC 控制器...`)
  
  for (const controller of controllers) {
    registerController(controller)
  }
  
  logger.info('所有 IPC 控制器注册完成')
}

/**
 * 自动注册所有被 @IpcController 装饰的控制器
 * 会自动实例化所有注册的控制器类并注册它们的 IPC 处理器
 * 
 * @example
 * ```typescript
 * // 在 main/ipc/index.ts 中
 * export function registerIpcHandlers(): void {
 *   autoRegisterControllers()
 * }
 * ```
 */
export function autoRegisterControllers(): void {
  const controllers = Array.from(controllerClassRegistry)
  logger.info(`自动发现 ${controllers.length} 个 IPC 控制器类`)
  
  const instances = controllers.map((ControllerClass) => new ControllerClass())
  registerControllers(instances)
}

/**
 * 移除所有已注册的控制器
 * 
 * @example
 * ```typescript
 * export function removeIpcHandlers(): void {
 *   removeAllControllers()
 * }
 * ```
 */
export function removeAllControllers(): void {
  let removedCount = 0
  
  for (const instance of registeredInstances) {
    const metadata = controllerRegistry.get(Object.getPrototypeOf(instance))
    
    if (!metadata) {
      continue
    }
    
    const prefix = metadata.prefix
    
    for (const handler of metadata.handlers) {
      const channel = prefix ? `${prefix}:${handler.channel}` : handler.channel
      ipcMain.removeHandler(channel)
      removedCount++
    }
  }
  
  registeredInstances.clear()
  
  logger.info(`已移除 ${removedCount} 个 IPC 处理器`)
}

/**
 * 简化的 IPC 处理器装饰器
 * 已废弃,请使用 @IpcHandler() 代替,它会自动推断 channel
 * 
 * @deprecated 使用 @IpcHandler() 代替
 */
export function AutoIpcHandler(options?: IpcHandlerOptions): MethodDecorator {
  return IpcHandler(options)
}

/**
 * 获取所有已注册的控制器信息
 * 用于调试和监控
 */
export function getRegisteredControllers(): Array<{
  name: string
  prefix?: string
  handlers: Array<{ channel: string; method: string }>
}> {
  const result: Array<{
    name: string
    prefix?: string
    handlers: Array<{ channel: string; method: string }>
  }> = []
  
  for (const [target, metadata] of controllerRegistry.entries()) {
    result.push({
      name: target.constructor.name,
      prefix: metadata.prefix,
      handlers: metadata.handlers.map((h) => ({
        channel: h.channel,
        method: String(h.methodName)
      }))
    })
  }
  
  return result
}

/**
 * 移除控制器的所有 IPC 处理器
 * 
 * @param instance 控制器实例
 */
export function unregisterController(instance: any): void {
  const metadata = controllerRegistry.get(Object.getPrototypeOf(instance))
  
  if (!metadata) {
    return
  }
  
  const prefix = metadata.prefix
  
  for (const handler of metadata.handlers) {
    const channel = prefix ? `${prefix}:${handler.channel}` : handler.channel
    ipcMain.removeHandler(channel)
  }
  
  registeredInstances.delete(instance)
  
  logger.info(`已移除 ${instance.constructor.name} 的所有 IPC 处理器`)
}
