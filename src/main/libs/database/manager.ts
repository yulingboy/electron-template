import { app } from 'electron'
import { JSONFilePreset } from 'lowdb/node'
import path from 'node:path'
import fs from 'node:fs/promises'

/**
 * 数据库管理器
 * 使用 lowdb 提供轻量级 JSON 数据库功能
 */
class DatabaseManager {
  private databases: Map<string, any> = new Map()
  private dbDir: string

  constructor() {
    this.dbDir = path.join(app.getPath('userData'), 'databases')
  }

  /**
   * 初始化数据库目录
   */
  async initialize(): Promise<void> {
    try {
      await fs.mkdir(this.dbDir, { recursive: true })
      console.log('[Database] Database directory initialized:', this.dbDir)
    } catch (error) {
      console.error('[Database] Failed to initialize database directory:', error)
      throw error
    }
  }

  /**
   * 获取或创建数据库实例
   * @param name 数据库名称
   * @param defaultData 默认数据
   */
  async getDatabase<T = any>(name: string, defaultData: T): Promise<any> {
    if (this.databases.has(name)) {
      return this.databases.get(name)
    }

    try {
      const dbPath = path.join(this.dbDir, `${name}.json`)
      const db = await JSONFilePreset<T>(dbPath, defaultData)
      
      this.databases.set(name, db)
      console.log(`[Database] Database "${name}" loaded from:`, dbPath)
      
      return db
    } catch (error) {
      console.error(`[Database] Failed to load database "${name}":`, error)
      throw error
    }
  }

  /**
   * 关闭数据库（写入数据）
   * @param name 数据库名称
   */
  async closeDatabase(name: string): Promise<void> {
    const db = this.databases.get(name)
    if (db) {
      await db.write()
      this.databases.delete(name)
      console.log(`[Database] Database "${name}" closed`)
    }
  }

  /**
   * 关闭所有数据库
   */
  async closeAll(): Promise<void> {
    const closePromises = Array.from(this.databases.keys()).map(name => 
      this.closeDatabase(name)
    )
    await Promise.all(closePromises)
    console.log('[Database] All databases closed')
  }

  /**
   * 获取数据库文件路径
   * @param name 数据库名称
   */
  getDatabasePath(name: string): string {
    return path.join(this.dbDir, `${name}.json`)
  }

  /**
   * 获取数据库目录路径
   */
  getDatabaseDir(): string {
    return this.dbDir
  }

  /**
   * 删除数据库文件
   * @param name 数据库名称
   */
  async deleteDatabase(name: string): Promise<void> {
    try {
      await this.closeDatabase(name)
      const dbPath = this.getDatabasePath(name)
      await fs.unlink(dbPath)
      console.log(`[Database] Database "${name}" deleted`)
    } catch (error) {
      console.error(`[Database] Failed to delete database "${name}":`, error)
      throw error
    }
  }

  /**
   * 列出所有数据库文件
   */
  async listDatabases(): Promise<string[]> {
    try {
      const files = await fs.readdir(this.dbDir)
      return files
        .filter(file => file.endsWith('.json'))
        .map(file => file.replace('.json', ''))
    } catch (error) {
      console.error('[Database] Failed to list databases:', error)
      return []
    }
  }
}

export const databaseManager = new DatabaseManager()
