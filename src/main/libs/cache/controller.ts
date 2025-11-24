import { IpcController, IpcHandler } from '../ipc'
import { cacheManager } from './manager'
import { settingsManager } from '../../modules/settings/manager'
import type { CacheStats } from '@shared/types'

/**
 * 缓存控制器
 * 处理缓存相关的 IPC 请求
 */
@IpcController()
export class CacheController {
  /**
   * 获取缓存统计信息
   */
  @IpcHandler({ operation: '获取缓存统计信息' })
  async getStats(): Promise<CacheStats> {
    return await cacheManager.getStats()
  }

  /**
   * 清除所有缓存
   */
  @IpcHandler({ operation: '清除所有缓存' })
  async clearAll(): Promise<{ success: boolean; message: string }> {
    return await cacheManager.clearAll()
  }

  /**
   * 清除过期缓存
   */
  @IpcHandler({ operation: '清除过期缓存' })
  async clearExpired(): Promise<{ success: boolean; deletedCount: number }> {
    const settings = settingsManager.getAllSettings()
    const expirationDays = settings.cacheExpiration || 7
    return await cacheManager.clearExpired(expirationDays)
  }

  /**
   * 计算缓存大小
   */
  @IpcHandler({ operation: '计算缓存大小' })
  async calculateSize(): Promise<{ size: number }> {
    const stats = await cacheManager.getStats()
    return { size: stats.totalSize }
  }
}
