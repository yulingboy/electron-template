import { app } from 'electron'
import { promises as fs } from 'fs'
import { join } from 'path'
import type { CacheStats } from '@shared/types'

/**
 * 缓存管理器
 * 负责应用缓存的创建、清理和统计
 */
class CacheManager {
  private cachePath: string
  private lastCleanTime: number = 0

  constructor() {
    this.cachePath = join(app.getPath('userData'), 'cache')
  }

  /**
   * 初始化缓存目录
   */
  async initialize(): Promise<void> {
    try {
      await fs.mkdir(this.cachePath, { recursive: true })
      console.log('[CacheManager] 缓存目录初始化成功:', this.cachePath)
    } catch (error) {
      console.error('[CacheManager] 缓存目录初始化失败:', error)
      throw error
    }
  }

  /**
   * 获取缓存统计信息
   */
  async getStats(): Promise<CacheStats> {
    try {
      await this.initialize()
      
      const { size, count } = await this.calculateCacheSize(this.cachePath)

      return {
        totalSize: size,
        fileCount: count,
        cachePath: this.cachePath,
        lastCleanTime: this.lastCleanTime || undefined
      }
    } catch (error) {
      console.error('[CacheManager] 获取缓存统计失败:', error)
      return {
        totalSize: 0,
        fileCount: 0,
        cachePath: this.cachePath,
        lastCleanTime: undefined
      }
    }
  }

  /**
   * 递归计算目录大小
   */
  private async calculateCacheSize(dirPath: string): Promise<{ size: number; count: number }> {
    let totalSize = 0
    let fileCount = 0

    try {
      const entries = await fs.readdir(dirPath, { withFileTypes: true })

      for (const entry of entries) {
        const fullPath = join(dirPath, entry.name)

        if (entry.isDirectory()) {
          const subStats = await this.calculateCacheSize(fullPath)
          totalSize += subStats.size
          fileCount += subStats.count
        } else {
          const stats = await fs.stat(fullPath)
          totalSize += stats.size
          fileCount++
        }
      }
    } catch (error) {
      console.error('[CacheManager] 计算缓存大小失败:', error)
    }

    return { size: totalSize, count: fileCount }
  }

  /**
   * 清除所有缓存
   */
  async clearAll(): Promise<{ success: boolean; message: string }> {
    try {
      await this.initialize()
      await this.removeDirectory(this.cachePath)
      await fs.mkdir(this.cachePath, { recursive: true })
      
      this.lastCleanTime = Date.now()
      
      return {
        success: true,
        message: '所有缓存已清除'
      }
    } catch (error) {
      console.error('[CacheManager] 清除缓存失败:', error)
      return {
        success: false,
        message: `清除缓存失败: ${error instanceof Error ? error.message : '未知错误'}`
      }
    }
  }

  /**
   * 清除过期缓存
   * @param expirationDays 过期天数
   */
  async clearExpired(expirationDays: number): Promise<{ success: boolean; deletedCount: number }> {
    try {
      await this.initialize()
      
      const now = Date.now()
      const expirationMs = expirationDays * 24 * 60 * 60 * 1000
      let deletedCount = 0

      const deleteExpiredFiles = async (dirPath: string): Promise<void> => {
        const entries = await fs.readdir(dirPath, { withFileTypes: true })

        for (const entry of entries) {
          const fullPath = join(dirPath, entry.name)

          try {
            if (entry.isDirectory()) {
              await deleteExpiredFiles(fullPath)
              // 检查目录是否为空，如果为空则删除
              const remaining = await fs.readdir(fullPath)
              if (remaining.length === 0) {
                await fs.rmdir(fullPath)
                deletedCount++
              }
            } else {
              const stats = await fs.stat(fullPath)
              const fileAge = now - stats.mtimeMs

              if (fileAge > expirationMs) {
                await fs.unlink(fullPath)
                deletedCount++
              }
            }
          } catch (error) {
            console.error(`[CacheManager] 删除文件失败: ${fullPath}`, error)
          }
        }
      }

      await deleteExpiredFiles(this.cachePath)
      this.lastCleanTime = Date.now()

      return {
        success: true,
        deletedCount
      }
    } catch (error) {
      console.error('[CacheManager] 清除过期缓存失败:', error)
      return {
        success: false,
        deletedCount: 0
      }
    }
  }

  /**
   * 递归删除目录
   */
  private async removeDirectory(dirPath: string): Promise<void> {
    try {
      const entries = await fs.readdir(dirPath, { withFileTypes: true })

      for (const entry of entries) {
        const fullPath = join(dirPath, entry.name)

        if (entry.isDirectory()) {
          await this.removeDirectory(fullPath)
          await fs.rmdir(fullPath)
        } else {
          await fs.unlink(fullPath)
        }
      }
    } catch (error) {
      console.error('[CacheManager] 删除目录失败:', error)
    }
  }

  /**
   * 获取缓存路径
   */
  getCachePath(): string {
    return this.cachePath
  }
}

// 导出单例
export const cacheManager = new CacheManager()
