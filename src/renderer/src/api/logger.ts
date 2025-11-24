/**
 * Logger API
 * 自动生成 - 请勿手动修改
 */

import { invoke } from './interceptor'
import type { LogData } from '@shared/types'

export const loggerApi = {
  /**
   * log
   */
  log: (data: LogData): Promise<any> => {
    return invoke('logger:log', data)
  },

  /**
   * getPath
   */
  getPath: (): Promise<any> => {
    return invoke('logger:getPath')
  },

  /**
   * 获取日志文件路径
   */
  getDir: (): Promise<any> => {
    return invoke('logger:getDir')
  },

  /**
   * 获取日志文件路径
   */
  getLogFiles: (): Promise<any> => {
    return invoke('logger:getLogFiles')
  },

  /**
   * 获取日志文件路径
   */
  getRecent: (lines: number = 100): Promise<any> => {
    return invoke('logger:getRecent', lines)
  },

  /**
   * 获取日志目录
   */
  getSize: (): Promise<any> => {
    return invoke('logger:getSize')
  },

  /**
   * 获取所有日志文件
   */
  clear: (): Promise<any> => {
    return invoke('logger:clear')
  },

  /**
   * 获取最近日志
   */
  cleanOld: (daysToKeep: number = 30): Promise<any> => {
    return invoke('logger:cleanOld', daysToKeep)
  },

  /**
   * 清空日志
   */
  export: (targetPath: string): Promise<any> => {
    return invoke('logger:export', targetPath)
  },

  /**
   * 清理旧日志
   */
  openDir: (): Promise<any> => {
    return invoke('logger:openDir')
  },

}
