import { BrowserWindow } from 'electron'
import type { WindowPoolConfig, PooledWindowInfo } from '@shared/types'
import { logger } from '../logger/logger'

/**
 * 池化窗口信息（内部使用）
 */
interface PooledWindow {
  window: BrowserWindow
  isIdle: boolean
  lastUsedAt: Date
  createdAt: Date
  useCount: number
}

/**
 * 窗口池管理器
 * 负责窗口的预创建、复用和回收
 */
export class WindowPool {
  private pool: Map<number, PooledWindow> = new Map()
  private config: Required<WindowPoolConfig>
  private cleanupTimer: NodeJS.Timeout | null = null
  private createWindowFn: () => BrowserWindow

  constructor(
    createWindowFn: () => BrowserWindow,
    config: WindowPoolConfig = {}
  ) {
    this.createWindowFn = createWindowFn
    this.config = {
      minSize: config.minSize ?? 0,
      maxSize: config.maxSize ?? 10,
      idleTimeout: config.idleTimeout ?? 5 * 60 * 1000, // 5分钟
      autoCleanup: config.autoCleanup ?? true,
      cleanupInterval: config.cleanupInterval ?? 60 * 1000 // 1分钟
    }

    // 启动自动清理
    if (this.config.autoCleanup) {
      this.startAutoCleanup()
    }

    // 预创建窗口
    this.prewarm()
  }

  /**
   * 预热窗口池
   */
  private prewarm(): void {
    const needCreate = this.config.minSize - this.pool.size
    if (needCreate > 0) {
      logger.info(`窗口池预热: 创建 ${needCreate} 个窗口`)
      for (let i = 0; i < needCreate; i++) {
        try {
          this.createPooledWindow()
        } catch (error) {
          logger.error('窗口池预热失败', error)
        }
      }
    }
  }

  /**
   * 创建池化窗口
   */
  private createPooledWindow(): BrowserWindow {
    const window = this.createWindowFn()
    
    const pooledWindow: PooledWindow = {
      window,
      isIdle: true,
      lastUsedAt: new Date(),
      createdAt: new Date(),
      useCount: 0
    }

    this.pool.set(window.id, pooledWindow)

    // 监听窗口关闭
    window.on('closed', () => {
      this.pool.delete(window.id)
      logger.debug(`窗口池: 窗口 ${window.id} 已从池中移除`)
    })

    // 初始隐藏窗口
    window.hide()
    
    logger.debug(`窗口池: 创建窗口 ${window.id}`)
    return window
  }

  /**
   * 从池中获取窗口
   */
  acquire(): BrowserWindow {
    // 查找空闲窗口
    for (const [id, pooled] of this.pool.entries()) {
      if (pooled.isIdle && !pooled.window.isDestroyed()) {
        pooled.isIdle = false
        pooled.lastUsedAt = new Date()
        pooled.useCount++
        logger.debug(`窗口池: 复用窗口 ${id} (使用次数: ${pooled.useCount})`)
        return pooled.window
      }
    }

    // 没有空闲窗口,创建新窗口
    if (this.pool.size < this.config.maxSize) {
      const window = this.createPooledWindow()
      const pooled = this.pool.get(window.id)!
      pooled.isIdle = false
      pooled.useCount++
      logger.info(`窗口池: 创建新窗口 ${window.id} (当前池大小: ${this.pool.size})`)
      return window
    }

    // 达到最大容量,强制复用最久未使用的窗口
    logger.warn(`窗口池已满 (${this.config.maxSize}),强制复用窗口`)
    const oldestWindow = this.findOldestIdleWindow()
    if (oldestWindow) {
      const pooled = this.pool.get(oldestWindow.id)!
      pooled.isIdle = false
      pooled.lastUsedAt = new Date()
      pooled.useCount++
      return oldestWindow
    }

    // 极端情况:所有窗口都在使用中,直接创建(不加入池)
    logger.error('窗口池: 所有窗口都在使用中,创建临时窗口')
    return this.createWindowFn()
  }

  /**
   * 归还窗口到池中
   */
  release(window: BrowserWindow): void {
    const pooled = this.pool.get(window.id)
    if (!pooled) {
      logger.warn(`窗口池: 窗口 ${window.id} 不在池中,跳过归还`)
      return
    }

    if (pooled.isIdle) {
      logger.warn(`窗口池: 窗口 ${window.id} 已是空闲状态`)
      return
    }

    // 重置窗口状态
    this.resetWindow(window)

    pooled.isIdle = true
    pooled.lastUsedAt = new Date()
    logger.debug(`窗口池: 归还窗口 ${window.id}`)

    // 检查是否需要清理
    this.checkPoolSize()
  }

  /**
   * 重置窗口状态
   */
  private resetWindow(window: BrowserWindow): void {
    try {
      // 隐藏窗口
      if (!window.isDestroyed()) {
        window.hide()
        
        // 清空导航历史
        if (window.webContents && !window.webContents.isDestroyed()) {
          window.webContents.clearHistory()
        }
      }
    } catch (error) {
      logger.error(`窗口池: 重置窗口 ${window.id} 失败`, error)
    }
  }

  /**
   * 检查并调整池大小
   */
  private checkPoolSize(): void {
    const idleCount = this.getIdleCount()
    const excessCount = idleCount - this.config.minSize

    if (excessCount > 0) {
      logger.debug(`窗口池: 空闲窗口过多 (${idleCount}),准备清理 ${excessCount} 个`)
      this.cleanupExcessWindows(excessCount)
    }
  }

  /**
   * 清理多余的窗口
   */
  private cleanupExcessWindows(count: number): void {
    let cleaned = 0
    const now = Date.now()

    // 按最后使用时间排序
    const sortedWindows = Array.from(this.pool.entries())
      .filter(([_, pooled]) => pooled.isIdle)
      .sort((a, b) => a[1].lastUsedAt.getTime() - b[1].lastUsedAt.getTime())

    for (const [id, pooled] of sortedWindows) {
      if (cleaned >= count) break

      // 只清理超时的窗口
      const idleTime = now - pooled.lastUsedAt.getTime()
      if (idleTime > this.config.idleTimeout) {
        try {
          if (!pooled.window.isDestroyed()) {
            pooled.window.destroy()
          }
          this.pool.delete(id)
          cleaned++
          logger.debug(`窗口池: 清理超时窗口 ${id} (空闲时间: ${Math.round(idleTime / 1000)}s)`)
        } catch (error) {
          logger.error(`窗口池: 清理窗口 ${id} 失败`, error)
        }
      }
    }
  }

  /**
   * 启动自动清理
   */
  private startAutoCleanup(): void {
    this.cleanupTimer = setInterval(() => {
      this.cleanup()
    }, this.config.cleanupInterval)

    logger.debug(`窗口池: 启动自动清理 (间隔: ${this.config.cleanupInterval}ms)`)
  }

  /**
   * 停止自动清理
   */
  private stopAutoCleanup(): void {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer)
      this.cleanupTimer = null
      logger.debug('窗口池: 停止自动清理')
    }
  }

  /**
   * 清理超时的空闲窗口
   */
  cleanup(): void {
    const now = Date.now()
    let cleanedCount = 0

    for (const [id, pooled] of this.pool.entries()) {
      if (!pooled.isIdle) continue

      const idleTime = now - pooled.lastUsedAt.getTime()
      
      // 超过空闲时间且超过最小容量
      if (idleTime > this.config.idleTimeout && this.pool.size > this.config.minSize) {
        try {
          if (!pooled.window.isDestroyed()) {
            pooled.window.destroy()
          }
          this.pool.delete(id)
          cleanedCount++
          logger.debug(`窗口池: 自动清理窗口 ${id} (空闲: ${Math.round(idleTime / 1000)}s)`)
        } catch (error) {
          logger.error(`窗口池: 清理窗口 ${id} 失败`, error)
        }
      }
    }

    if (cleanedCount > 0) {
      logger.info(`窗口池: 自动清理完成,清理 ${cleanedCount} 个窗口 (当前: ${this.pool.size})`)
    }
  }

  /**
   * 清空窗口池
   */
  clear(): void {
    logger.info(`窗口池: 清空所有窗口 (${this.pool.size} 个)`)
    
    for (const [id, pooled] of this.pool.entries()) {
      try {
        if (!pooled.window.isDestroyed()) {
          pooled.window.destroy()
        }
      } catch (error) {
        logger.error(`窗口池: 销毁窗口 ${id} 失败`, error)
      }
    }
    
    this.pool.clear()
  }

  /**
   * 销毁窗口池
   */
  destroy(): void {
    logger.info('窗口池: 销毁')
    this.stopAutoCleanup()
    this.clear()
  }

  /**
   * 查找最久未使用的空闲窗口
   */
  private findOldestIdleWindow(): BrowserWindow | null {
    let oldest: PooledWindow | null = null
    let oldestTime = Infinity

    for (const pooled of this.pool.values()) {
      if (pooled.isIdle && !pooled.window.isDestroyed()) {
        const time = pooled.lastUsedAt.getTime()
        if (time < oldestTime) {
          oldestTime = time
          oldest = pooled
        }
      }
    }

    return oldest?.window || null
  }

  /**
   * 获取空闲窗口数量
   */
  private getIdleCount(): number {
    return Array.from(this.pool.values()).filter(p => p.isIdle).length
  }

  /**
   * 获取活跃窗口数量
   */
  private getActiveCount(): number {
    return Array.from(this.pool.values()).filter(p => !p.isIdle).length
  }

  /**
   * 获取池状态
   */
  getState() {
    return {
      total: this.pool.size,
      idle: this.getIdleCount(),
      active: this.getActiveCount(),
      minSize: this.config.minSize,
      maxSize: this.config.maxSize
    }
  }

  /**
   * 获取所有池化窗口信息
   */
  getPooledWindows(): PooledWindowInfo[] {
    return Array.from(this.pool.entries()).map(([id, pooled]) => ({
      id,
      isIdle: pooled.isIdle,
      lastUsedAt: pooled.lastUsedAt,
      createdAt: pooled.createdAt,
      useCount: pooled.useCount
    }))
  }

  /**
   * 更新配置
   */
  updateConfig(config: Partial<WindowPoolConfig>): void {
    Object.assign(this.config, config)
    logger.info('窗口池: 配置已更新', this.config)

    // 重启自动清理
    if (this.config.autoCleanup && !this.cleanupTimer) {
      this.startAutoCleanup()
    } else if (!this.config.autoCleanup && this.cleanupTimer) {
      this.stopAutoCleanup()
    }

    // 调整池大小
    this.prewarm()
    this.checkPoolSize()
  }
}
