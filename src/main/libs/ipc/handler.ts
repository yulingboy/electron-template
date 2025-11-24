/**
 * IPC 处理器核心库
 * 提供统一的 IPC 错误处理和响应格式
 */

import { logger } from '../logger/logger'

/**
 * 标准响应接口
 */
export interface ApiResult<T = any> {
  success: boolean
  data?: T
  error?: string
}

/**
 * IPC 通信类型
 */
export type IpcType = 'invoke' | 'send' | 'on'

/**
 * IPC 处理器配置
 */
export interface IpcHandlerOptions {
  /** 操作描述，用于日志记录 */
  operation?: string
  /** IPC 通信类型，默认 invoke */
  type?: IpcType
  /** 是否记录成功日志 */
  logSuccess?: boolean
  /** 是否记录错误日志 */
  logError?: boolean
  /** 默认错误消息 */
  defaultError?: string
}

/**
 * 包装 IPC 处理器，统一错误处理
 * 
 * @param fn IPC 处理函数
 * @param options 配置选项
 * @returns 返回包装后的处理函数
 * 
 * @example
 * ```typescript
 * ipcMain.handle('user:get', ipcHandler(
 *   async (event, userId: string) => {
 *     return await userService.getById(userId)
 *   },
 *   { operation: '获取用户' }
 * ))
 * ```
 */
export function ipcHandler<TArgs extends any[], TResult>(
  fn: (event: Electron.IpcMainInvokeEvent, ...args: TArgs) => Promise<TResult>,
  options: IpcHandlerOptions = {}
): (event: Electron.IpcMainInvokeEvent, ...args: TArgs) => Promise<ApiResult<TResult>> {
  const {
    operation = '操作',
    logSuccess = false,
    logError = true,
    defaultError = `${operation}失败`
  } = options

  return async (event: Electron.IpcMainInvokeEvent, ...args: TArgs): Promise<ApiResult<TResult>> => {
    try {
      const result = await fn(event, ...args)
      
      if (logSuccess) {
        logger.info(`${operation}成功`)
      }
      
      return {
        success: true,
        data: result
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : defaultError
      
      if (logError) {
        logger.error(`${operation}失败:`, error)
      }
      
      return {
        success: false,
        error: errorMessage
      }
    }
  }
}

/**
 * 包装异步函数，统一处理错误
 * 
 * @param fn 异步函数
 * @param options 配置选项
 * @returns 返回包装后的函数
 * 
 * @example
 * ```typescript
 * const getUser = wrapAsync(async (id: string) => {
 *   const user = await userService.getById(id)
 *   return user
 * }, { operation: '获取用户', logSuccess: true })
 * 
 * const result = await getUser('123')
 * // { success: true, data: {...} } 或 { success: false, error: '...' }
 * ```
 */
export function wrapAsync<TArgs extends any[], TResult>(
  fn: (...args: TArgs) => Promise<TResult>,
  options: IpcHandlerOptions = {}
): (...args: TArgs) => Promise<ApiResult<TResult>> {
  const {
    operation = '操作',
    logSuccess = false,
    logError = true,
    defaultError = `${operation}失败`
  } = options

  return async (...args: TArgs): Promise<ApiResult<TResult>> => {
    try {
      const result = await fn(...args)
      
      if (logSuccess) {
        logger.info(`${operation}成功`, args.length > 0 ? args : undefined)
      }
      
      return {
        success: true,
        data: result
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : defaultError
      
      if (logError) {
        logger.error(`${operation}失败:`, error)
      }
      
      return {
        success: false,
        error: errorMessage
      }
    }
  }
}

/**
 * 安全执行函数，捕获所有错误
 * 
 * @param fn 要执行的函数
 * @param options 配置选项
 * @returns 返回执行结果或 undefined（出错时）
 * 
 * @example
 * ```typescript
 * const user = await safeExec(
 *   () => userService.getById('123'),
 *   { operation: '获取用户', logError: true }
 * )
 * ```
 */
export async function safeExec<T>(
  fn: () => Promise<T> | T,
  options: IpcHandlerOptions = {}
): Promise<T | undefined> {
  const {
    operation = '操作',
    logError = true,
    defaultError = `${operation}失败`
  } = options

  try {
    return await fn()
  } catch (error) {
    if (logError) {
      const errorMessage = error instanceof Error ? error.message : defaultError
      logger.error(`${operation}失败:`, errorMessage)
    }
    return undefined
  }
}

/**
 * 简化版：仅用于返回成功/失败结果
 * 
 * @param fn 异步函数
 * @param errorMessage 错误消息
 * @returns 返回 { success: boolean, error?: string, data?: T }
 */
export async function tryAsync<T>(
  fn: () => Promise<T>,
  errorMessage = '操作失败'
): Promise<{ success: boolean; error?: string; data?: T }> {
  try {
    const data = await fn()
    return { success: true, data }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : errorMessage
    }
  }
}

/**
 * 批量安全执行函数
 * 
 * @param fns 要执行的函数数组
 * @param options 配置选项
 * @returns 返回成功的结果数组
 * 
 * @example
 * ```typescript
 * const results = await safeExecBatch([
 *   () => service1.getData(),
 *   () => service2.getData(),
 *   () => service3.getData()
 * ], { operation: '批量获取数据' })
 * ```
 */
export async function safeExecBatch<T>(
  fns: Array<() => Promise<T>>,
  options: IpcHandlerOptions = {}
): Promise<T[]> {
  const results: T[] = []
  
  for (const fn of fns) {
    const result = await safeExec(fn, options)
    if (result !== undefined) {
      results.push(result)
    }
  }
  
  return results
}
