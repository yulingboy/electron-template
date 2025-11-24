/**
 * 缓存相关的 IPC 通道类型定义
 */

/**
 * 缓存统计信息
 */
export interface CacheStats {
  /** 缓存总大小（字节） */
  totalSize: number
  /** 缓存文件数量 */
  fileCount: number
  /** 缓存路径 */
  cachePath: string
  /** 最后清理时间 */
  lastCleanTime?: number
}

/**
 * 缓存通道定义
 */
export interface CacheChannels {
  /** 获取缓存统计信息 */
  'cache:getStats': {
    invoke: {
      params: []
      return: CacheStats
    }
  }

  /** 清除所有缓存 */
  'cache:clearAll': {
    invoke: {
      params: []
      return: { success: boolean; message: string }
    }
  }

  /** 清除过期缓存 */
  'cache:clearExpired': {
    invoke: {
      params: []
      return: { success: boolean; deletedCount: number }
    }
  }

  /** 计算缓存大小 */
  'cache:calculateSize': {
    invoke: {
      params: []
      return: { size: number }
    }
  }
}
