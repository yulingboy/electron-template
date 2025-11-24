/**
 * 数据库相关类型定义
 */

/**
 * 数据库操作结果
 */
export interface DatabaseResult {
  success: boolean
  message: string
}

/**
 * 数据库 IPC 通道定义
 */
export const DatabaseChannels = {
  GET_DIR: 'database:getDatabaseDir',
  LIST: 'database:listDatabases',
  DELETE: 'database:deleteDatabase',
  GET_PATH: 'database:getDatabasePath'
} as const
