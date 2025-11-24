/**
 * Database API
 * 自动生成 - 请勿手动修改
 */

import { invoke } from './interceptor'

export const databaseApi = {
  /**
   * 获取数据库目录路径
   */
  getDatabaseDir: (): Promise<string> => {
    return invoke('database:getDatabaseDir')
  },

  /**
   * 获取数据库目录路径
   */
  listDatabases: (): Promise<string[]> => {
    return invoke('database:listDatabases')
  },

  /**
   * 获取数据库目录路径
   */
  deleteDatabase: (name: string): Promise<{ success: boolean; message: string }> => {
    return invoke('database:deleteDatabase', name)
  },

  /**
   * 删除数据库
   */
  getDatabasePath: (name: string): Promise<string> => {
    return invoke('database:getDatabasePath', name)
  },

}
