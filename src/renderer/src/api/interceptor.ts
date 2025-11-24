/**
 * API 拦截器
 * 统一处理响应数据和错误
 */

/**
 * 后端标准响应格式
 */
interface ApiResult<T = any> {
  success: boolean
  data?: T
  error?: string
}

/**
 * IPC 通信类型
 */
export type IpcType = 'invoke' | 'send' | 'on' | 'once'

/**
 * invoke: 双向通信,等待响应(异步请求-响应模式)
 * 用于需要返回值的操作,如查询数据、执行操作并返回结果
 * @example
 * const settings = await invoke('settings:getAll')
 */
export async function invoke<T = any>(channel: string, ...args: any[]): Promise<T> {
  try {
    const response: ApiResult<T> = await window.electron.ipcRenderer.invoke(channel, ...args)
    
    // 检查是否是标准响应格式
    if (response && typeof response === 'object' && 'success' in response) {
      if (!response.success) {
        throw new Error(response.error || '操作失败')
      }
      return response.data as T
    }
    
    // 兼容旧格式:如果响应是对象且只有一个键,自动解包
    if (response && typeof response === 'object' && !Array.isArray(response)) {
      const keys = Object.keys(response)
      if (keys.length === 1) {
        return response[keys[0]] as T
      }
    }
    
    return response as T
  } catch (error) {
    console.error(`[IPC Error] ${channel}:`, error)
    throw error
  }
}

/**
 * send: 单向通信,不等待响应(发射模式)
 * 用于不需要返回值的通知操作,如日志记录、状态更新
 * @example
 * send('log:info', 'User logged in')
 */
export function send(channel: string, ...args: any[]): void {
  try {
    window.electron.ipcRenderer.send(channel, ...args)
  } catch (error) {
    console.error(`[IPC Send Error] ${channel}:`, error)
  }
}

/**
 * on: 持续监听主进程事件(订阅模式)
 * 用于接收主进程的持续推送,如实时状态更新、进度通知
 * @returns 取消订阅函数
 * @example
 * const unsubscribe = on('download:progress', (progress) => {
 *   console.log('Download progress:', progress)
 * })
 * // 取消订阅
 * unsubscribe()
 */
export function on<T = any>(channel: string, callback: (data: T) => void): () => void {
  try {
    const handler = (_event: any, ...args: any[]) => {
      const data = args[0]
      
      // 如果是标准响应格式,自动解包
      if (data && typeof data === 'object' && 'success' in data) {
        if (data.success) {
          callback(data.data as T)
        } else {
          console.error(`[IPC Event Error] ${channel}:`, data.error)
        }
      } else {
        callback(data as T)
      }
    }
    
    window.electron.ipcRenderer.on(channel, handler)
    
    // 返回取消订阅函数
    return () => {
      window.electron.ipcRenderer.removeListener(channel, handler)
    }
  } catch (error) {
    console.error(`[IPC On Error] ${channel}:`, error)
    return () => {}
  }
}

/**
 * once: 一次性监听主进程事件(一次性订阅模式)
 * 用于接收主进程的一次性通知,如窗口就绪、初始化完成
 * @returns Promise 包装的响应数据
 * @example
 * const config = await once('app:ready')
 */
export function once<T = any>(channel: string): Promise<T> {
  return new Promise((resolve, reject) => {
    try {
      window.electron.ipcRenderer.once(channel, (_event: any, ...args: any[]) => {
        const data = args[0]
        
        // 如果是标准响应格式,自动解包
        if (data && typeof data === 'object' && 'success' in data) {
          if (data.success) {
            resolve(data.data as T)
          } else {
            reject(new Error(data.error || '操作失败'))
          }
        } else {
          resolve(data as T)
        }
      })
    } catch (error) {
      console.error(`[IPC Once Error] ${channel}:`, error)
      reject(error)
    }
  })
}
