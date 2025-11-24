/**
 * 窗口池相关类型定义
 */

/**
 * 窗口池配置
 */
export interface WindowPoolConfig {
  /** 最小预创建窗口数 */
  minSize?: number
  /** 最大窗口池容量 */
  maxSize?: number
  /** 空闲窗口超时时间(毫秒) */
  idleTimeout?: number
  /** 是否启用自动清理 */
  autoCleanup?: boolean
  /** 清理检查间隔(毫秒) */
  cleanupInterval?: number
}

/**
 * 窗口池状态
 */
export interface WindowPoolState {
  /** 总窗口数 */
  total: number
  /** 空闲窗口数 */
  idle: number
  /** 使用中窗口数 */
  active: number
  /** 最小容量 */
  minSize: number
  /** 最大容量 */
  maxSize: number
}

/**
 * 池化窗口信息
 */
export interface PooledWindowInfo {
  /** 窗口 ID */
  id: number
  /** 是否空闲 */
  isIdle: boolean
  /** 最后使用时间 */
  lastUsedAt: Date
  /** 创建时间 */
  createdAt: Date
  /** 使用次数 */
  useCount: number
}
