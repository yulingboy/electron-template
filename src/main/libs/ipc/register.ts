/**
 * IPC 处理器注册管理
 * 提供自动加载和注册 IPC 控制器的功能
 */

import { autoRegisterControllers, removeAllControllers } from './decorators'
import { logger } from '../logger/logger'

/**
 * 自动加载所有控制器
 * 使用 Vite 的 import.meta.glob 自动导入所有控制器文件
 */
function autoLoadControllers(): void {
  // 自动导入所有控制器文件（触发装饰器执行）
  const controllers = import.meta.glob([
    '../../modules/**/controller.ts',
    '../**/controller.ts',
    '../**/controllers/*.controller.ts'
  ], { eager: true })

  // 装饰器已在导入时自动执行，无需额外处理
  const count = Object.keys(controllers).length
  logger.info(`自动发现 ${count} 个控制器文件`)
}

/**
 * 注册所有 IPC 处理器
 * 自动发现并注册所有被 @IpcController 装饰的控制器
 */
export function registerIpcHandlers(): void {
  // 自动加载所有控制器
  autoLoadControllers()
  
  // 自动注册所有控制器
  autoRegisterControllers()
}

/**
 * 移除所有 IPC 处理器
 */
export function removeIpcHandlers(): void {
  // 自动移除所有已注册的控制器
  removeAllControllers()
}
