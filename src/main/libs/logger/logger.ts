import log from 'electron-log'
import { app } from 'electron'
import { promises as fs } from 'fs'
import { join } from 'path'
import type { LogLevel, LoggerConfig } from '@shared/types'

/**
 * Logger 类 - 支持日志轮转和按级别分割
 */
export class Logger {
  private readonly namespace: string
  private logDir: string

  constructor(namespace = 'default', config?: LoggerConfig) {
    this.namespace = namespace
    this.logDir = join(app.getPath('userData'), 'logs')

    // 应用配置
    this.configure(config)
  }

  /**
   * 配置 logger - 支持日志轮转和按级别分割
   */
  configure(config?: LoggerConfig): void {
    const logLevel = config?.level || 'info'
    
    // 控制台输出配置 - 开发环境显示所有日志，生产环境只显示 info 及以上
    log.transports.console.level = process.env.NODE_ENV === 'development' ? 'silly' : 'info'
    log.transports.console.format = '[{y}-{m}-{d} {h}:{i}:{s}] [{level}] {text}'

    // 主日志文件配置 - 只写入 info 及以上级别的日志（不包含 debug 和 silly）
    // 即使配置了更低的级别，文件日志也只记录 info/warn/error
    log.transports.file.level = logLevel === 'debug' || logLevel === 'silly' ? 'info' : logLevel
    log.transports.file.format = '[{y}-{m}-{d} {h}:{i}:{s}] [{level}] {text}'
    log.transports.file.maxSize = config?.maxSize || 10 * 1024 * 1024 // 10MB
    log.transports.file.resolvePathFn = () => {
      const date = new Date()
      const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
      return join(this.logDir, `${dateStr}-main.log`)
    }

    // 错误日志单独文件
    log.errorHandler.startCatching({
      showDialog: false,
      onError: (error) => {
        this.error('Uncaught Error:', error)
      }
    })

    // 创建自定义错误日志传输
    this.setupErrorTransport()
  }

  /**
   * 设置错误日志单独传输
   */
  private setupErrorTransport(): void {
    const errorTransport = (message: any) => {
      if (message.level === 'error') {
        const date = new Date()
        const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
        const errorLogPath = join(this.logDir, `${dateStr}-error.log`)
        
        const formatStr = typeof log.transports.file.format === 'string' ? log.transports.file.format : '[{y}-{m}-{d} {h}:{i}:{s}] [{level}] {text}'
        const logMessage = formatStr
          .replace('{y}', String(date.getFullYear()))
          .replace('{m}', String(date.getMonth() + 1).padStart(2, '0'))
          .replace('{d}', String(date.getDate()).padStart(2, '0'))
          .replace('{h}', String(date.getHours()).padStart(2, '0'))
          .replace('{i}', String(date.getMinutes()).padStart(2, '0'))
          .replace('{s}', String(date.getSeconds()).padStart(2, '0'))
          .replace('{level}', message.level)
          .replace('{text}', typeof message.data[0] === 'string' ? message.data[0] : JSON.stringify(message.data[0]))

        fs.appendFile(errorLogPath, logMessage + '\n', 'utf-8').catch(console.error)
      }
      return message
    }

    log.hooks.push(errorTransport as any)
  }

  /**
   * 设置日志级别
   */
  setLevel(level: LogLevel): void {
    // 文件日志最低只记录 info 级别，调试日志仅控制台输出
    log.transports.file.level = level === 'debug' || level === 'silly' ? 'info' : level
    log.transports.console.level = level
  }

  /**
   * 设置日志文件路径
   */
  setFilePath(path: string): void {
    log.transports.file.resolvePathFn = () => path
  }

  /**
   * 获取日志文件路径
   */
  getFilePath(): string {
    return log.transports.file.getFile().path
  }

  /**
   * 获取日志目录
   */
  getLogDir(): string {
    return this.logDir
  }

  /**
   * 获取所有日志文件列表
   */
  async getLogFiles(): Promise<Array<{ name: string; path: string; size: number; mtime: Date }>> {
    try {
      await fs.mkdir(this.logDir, { recursive: true })
      const files = await fs.readdir(this.logDir)
      const logFiles = files.filter(file => file.endsWith('.log'))
      
      const fileInfos = await Promise.all(
        logFiles.map(async (file) => {
          const filePath = join(this.logDir, file)
          const stats = await fs.stat(filePath)
          return {
            name: file,
            path: filePath,
            size: stats.size,
            mtime: stats.mtime
          }
        })
      )
      
      // 按修改时间倒序排列
      return fileInfos.sort((a, b) => b.mtime.getTime() - a.mtime.getTime())
    } catch (error) {
      console.error('获取日志文件列表失败:', error)
      return []
    }
  }

  /**
   * 错误日志
   */
  error(message: string, ...args: unknown[]): void {
    log.error(`[${this.namespace}] ${message}`, ...args)
  }

  /**
   * 警告日志
   */
  warn(message: string, ...args: unknown[]): void {
    log.warn(`[${this.namespace}] ${message}`, ...args)
  }

  /**
   * 信息日志
   */
  info(message: string, ...args: unknown[]): void {
    log.info(`[${this.namespace}] ${message}`, ...args)
  }

  /**
   * 详细日志
   */
  verbose(message: string, ...args: unknown[]): void {
    log.verbose(`[${this.namespace}] ${message}`, ...args)
  }

  /**
   * 调试日志
   */
  debug(message: string, ...args: unknown[]): void {
    log.debug(`[${this.namespace}] ${message}`, ...args)
  }

  /**
   * 详尽日志
   */
  silly(message: string, ...args: unknown[]): void {
    log.silly(`[${this.namespace}] ${message}`, ...args)
  }

  /**
   * 性能日志
   */
  perf(label: string, startTime: number): void {
    const duration = Date.now() - startTime
    log.info(`[${this.namespace}][PERF] ${label}: ${duration}ms`)
  }

  /**
   * 异常日志（带堆栈）
   */
  exception(error: Error, context?: string): void {
    const message = context ? `${context}: ${error.message}` : error.message
    log.error(`[${this.namespace}][EXCEPTION] ${message}`, {
      stack: error.stack,
      name: error.name
    })
  }

  /**
   * 清空日志文件
   */
  async clearLogs(): Promise<void> {
    try {
      const files = await this.getLogFiles()
      await Promise.all(files.map(file => fs.unlink(file.path)))
      this.info('所有日志已清空')
    } catch (error) {
      console.error('清空日志失败:', error)
      throw error
    }
  }

  /**
   * 清理旧日志（保留最近 N 天）
   */
  async cleanOldLogs(daysToKeep: number = 30): Promise<number> {
    try {
      const files = await this.getLogFiles()
      const cutoffDate = new Date()
      cutoffDate.setDate(cutoffDate.getDate() - daysToKeep)
      
      const filesToDelete = files.filter(file => file.mtime < cutoffDate)
      
      await Promise.all(filesToDelete.map(file => fs.unlink(file.path)))
      
      if (filesToDelete.length > 0) {
        this.info(`清理了 ${filesToDelete.length} 个旧日志文件`)
      }
      
      return filesToDelete.length
    } catch (error) {
      console.error('清理旧日志失败:', error)
      return 0
    }
  }

  /**
   * 获取日志内容（最近 N 行）
   */
  async getRecentLogs(lines: number = 100): Promise<string[]> {
    try {
      const files = await this.getLogFiles()
      if (files.length === 0) return []
      
      // 只读取最新的日志文件
      const latestFile = files[0]
      const content = await fs.readFile(latestFile.path, 'utf-8')
      const allLines = content.split('\n').filter((line) => line.trim())
      return allLines.slice(-lines)
    } catch (error) {
      console.error('读取日志失败:', error)
      return []
    }
  }

  /**
   * 获取所有日志文件的总大小
   */
  async getLogSize(): Promise<number> {
    try {
      const files = await this.getLogFiles()
      return files.reduce((total, file) => total + file.size, 0)
    } catch (error) {
      return 0
    }
  }

  /**
   * 导出所有日志到指定目录
   */
  async exportLogs(targetPath: string): Promise<void> {
    try {
      const files = await this.getLogFiles()
      
      // 如果目标路径是文件，只导出最新的日志
      const stats = await fs.stat(targetPath).catch(() => null)
      
      if (stats === null || !stats.isDirectory()) {
        // 导出单个合并的日志文件
        const allContent: string[] = []
        for (const file of files) {
          const content = await fs.readFile(file.path, 'utf-8')
          allContent.push(`\n=== ${file.name} ===\n`)
          allContent.push(content)
        }
        await fs.writeFile(targetPath, allContent.join('\n'), 'utf-8')
      } else {
        // 导出到目录，保持原始文件名
        await Promise.all(
          files.map(file => 
            fs.copyFile(file.path, join(targetPath, file.name))
          )
        )
      }
      
      this.info(`日志已导出到: ${targetPath}`)
    } catch (error) {
      throw new Error(`导出日志失败: ${error instanceof Error ? error.message : '未知错误'}`)
    }
  }
}

// 创建默认 logger 实例
export const logger = new Logger('app')
