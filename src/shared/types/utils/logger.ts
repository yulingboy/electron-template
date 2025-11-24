/**
 * 日志相关的类型定义
 */

import type { LogLevel } from '../logger'

export type { LogLevel }

/**
 * 日志配置接口
 */
export interface LoggerConfig {
  level?: LogLevel
  maxSize?: number
  maxFiles?: number
  format?: string
}

/**
 * 日志条目接口
 */
export interface LogEntry {
  level: LogLevel
  message: string
  timestamp: string
  namespace?: string
  data?: any
}

/**
 * 日志查询选项
 */
export interface LogQueryOptions {
  level?: LogLevel
  startDate?: Date
  endDate?: Date
  limit?: number
  namespace?: string
}

/**
 * 日志统计信息
 */
export interface LogStats {
  totalLogs: number
  errorCount: number
  warnCount: number
  infoCount: number
  size: number
  oldestLog?: Date
  newestLog?: Date
}

