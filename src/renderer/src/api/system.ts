/**
 * System API
 * 自动生成 - 请勿手动修改
 */

import { invoke } from './interceptor'
import type { SystemInfo, AppInfo } from '@shared/types'

export const systemApi = {
  /**
   * getInfo
   */
  getInfo: (): Promise<any> => {
    return invoke('system:getInfo')
  },

  /**
   * getAppInfo
   */
  getAppInfo: (): Promise<any> => {
    return invoke('system:getAppInfo')
  },

  /**
   * 获取应用信息
   */
  getTheme: (): Promise<any> => {
    return invoke('system:getTheme')
  },

  /**
   * 获取系统主题
   */
  setTheme: (theme: 'light' | 'dark' | 'system'): Promise<any> => {
    return invoke('system:setTheme', theme)
  },

  /**
   * 获取系统主题
   */
  showItemInFolder: (fullPath: string): Promise<any> => {
    return invoke('system:showItemInFolder', fullPath)
  },

  /**
   * 设置主题源
   */
  openPath: (path: string): Promise<any> => {
    return invoke('system:openPath', path)
  },

  /**
   * 在文件夹中显示
   */
  openExternal: (url: string): Promise<any> => {
    return invoke('system:openExternal', url)
  },

  /**
   * 打开路径
   */
  beep: (): Promise<any> => {
    return invoke('system:beep')
  },

  /**
   * 打开路径
   */
  relaunchAsAdmin: (): Promise<any> => {
    return invoke('system:relaunchAsAdmin')
  },

}
