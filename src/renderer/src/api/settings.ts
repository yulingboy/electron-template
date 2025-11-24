/**
 * Settings API
 * 自动生成 - 请勿手动修改
 */

import { invoke } from './interceptor'
import type { AppSettings } from '@shared/types'

export const settingsApi = {
  /**
   * 获取所有设置
   */
  getAllSettings: (): Promise<any> => {
    return invoke('settings:getAllSettings')
  },

  /**
   * 获取所有设置
   */
  getSetting: (key: keyof AppSettings): Promise<any> => {
    return invoke('settings:getSetting', key)
  },

  /**
   * 获取所有设置
   */
  setSetting: (key: keyof AppSettings, value: any): Promise<any> => {
    return invoke('settings:setSetting', key, value)
  },

  /**
   * 批量设置
   */
  setMultiple: (settings: Partial<AppSettings>): Promise<any> => {
    return invoke('settings:setMultiple', settings)
  },

  /**
   * 重置所有设置
   */
  resetAll: (): Promise<any> => {
    return invoke('settings:resetAll')
  },

  /**
   * 重置所有设置
   */
  resetSetting: (key: keyof AppSettings): Promise<any> => {
    return invoke('settings:resetSetting', key)
  },

  /**
   * 重置设置
   */
  getDefault: (): Promise<any> => {
    return invoke('settings:getDefault')
  },

  /**
   * 获取默认设置
   */
  getPath: (): Promise<any> => {
    return invoke('settings:getPath')
  },

  /**
   * 获取默认设置
   */
  exportSettings: (filePath: string): Promise<any> => {
    return invoke('settings:exportSettings', filePath)
  },

  /**
   * 获取设置路径
   */
  importSettings: (filePath: string): Promise<any> => {
    return invoke('settings:importSettings', filePath)
  },

  /**
   * 导入设置
   */
  applyTheme: (): Promise<any> => {
    return invoke('settings:applyTheme')
  },

  /**
   * 导入设置
   */
  applyAutoLaunch: (): Promise<any> => {
    return invoke('settings:applyAutoLaunch')
  },

}
