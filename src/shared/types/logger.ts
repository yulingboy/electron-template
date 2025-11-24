/**
 * 日志相关类型定义
 */

export type LogLevel = 'error' | 'warn' | 'info' | 'verbose' | 'debug' | 'silly'

/**
 * 日志数据接口
 */
export interface LogData {
  level: LogLevel | 'perf' | 'exception'
  message: string
  args?: any[]
  startTime?: number
  error?: { message: string; stack?: string; name?: string }
  context?: string
}
