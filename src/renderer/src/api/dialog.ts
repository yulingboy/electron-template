/**
 * Dialog API
 * 自动生成 - 请勿手动修改
 */

import { invoke } from './interceptor'
import type { DialogConfig, FileFilter } from '@shared/types'

export const dialogApi = {
  /**
   * 显示信息对话框
   */
  showInfo: (config: DialogConfig): Promise<any> => {
    return invoke('dialog:showInfo', config)
  },

  /**
   * 显示警告对话框
   */
  showWarning: (config: DialogConfig): Promise<any> => {
    return invoke('dialog:showWarning', config)
  },

  /**
   * 显示错误对话框
   */
  showError: (config: DialogConfig): Promise<any> => {
    return invoke('dialog:showError', config)
  },

  /**
   * 显示确认对话框
   */
  showConfirm: (config: DialogConfig): Promise<any> => {
    return invoke('dialog:showConfirm', config)
  },

  /**
   * 显示打开文件对话框
   */
  showOpenFile: (options: { title?: string; filters?: FileFilter[]; multiSelections?: boolean }): Promise<any> => {
    return invoke('dialog:showOpenFile', options)
  },

  /**
   * 显示打开文件夹对话框
   */
  showOpenFolder: (options: { title?: string; multiSelections?: boolean }): Promise<any> => {
    return invoke('dialog:showOpenFolder', options)
  },

  /**
   * 显示保存文件对话框
   */
  showSaveFile: (options: { title?: string; defaultPath?: string; filters?: FileFilter[] }): Promise<any> => {
    return invoke('dialog:showSaveFile', options)
  },

}
