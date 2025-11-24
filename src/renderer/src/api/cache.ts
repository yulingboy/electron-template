/**
 * Cache API
 * 自动生成 - 请勿手动修改
 */

import { invoke } from './interceptor'
import type { CacheStats } from '@shared/types'

export const cacheApi = {
  /**
   * 获取缓存统计信息
   */
  getStats: (): Promise<CacheStats> => {
    return invoke('cache:getStats')
  },

  /**
   * 获取缓存统计信息
   */
  clearAll: (): Promise<{ success: boolean; message: string }> => {
    return invoke('cache:clearAll')
  },

  /**
   * 获取缓存统计信息
   */
  clearExpired: (): Promise<{ success: boolean; deletedCount: number }> => {
    return invoke('cache:clearExpired')
  },

  /**
   * 清除所有缓存
   */
  calculateSize: (): Promise<{ size: number }> => {
    return invoke('cache:calculateSize')
  },

}
