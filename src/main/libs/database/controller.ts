import { IpcController, IpcHandler } from '../ipc'
import { databaseManager } from './manager'

/**
 * 数据库 IPC 控制器
 */
@IpcController()
export class DatabaseController {
  /**
   * 获取数据库目录路径
   */
  @IpcHandler({ operation: '获取数据库目录路径' })
  async getDatabaseDir(): Promise<string> {
    return databaseManager.getDatabaseDir()
  }

  /**
   * 列出所有数据库
   */
  @IpcHandler({ operation: '列出所有数据库' })
  async listDatabases(): Promise<string[]> {
    return await databaseManager.listDatabases()
  }

  /**
   * 删除数据库
   */
  @IpcHandler({ operation: '删除数据库' })
  async deleteDatabase(name: string): Promise<{ success: boolean; message: string }> {
    try {
      await databaseManager.deleteDatabase(name)
      return {
        success: true,
        message: `数据库 "${name}" 已删除`
      }
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : '删除数据库失败'
      }
    }
  }

  /**
   * 获取数据库文件路径
   */
  @IpcHandler({ operation: '获取数据库文件路径' })
  async getDatabasePath(name: string): Promise<string> {
    return databaseManager.getDatabasePath(name)
  }
}
