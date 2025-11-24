/**
 * Clipboard API
 * 自动生成 - 请勿手动修改
 */

import { invoke } from './interceptor'

export const clipboardApi = {
  /**
   * readText
   */
  readText: (): Promise<any> => {
    return invoke('clipboard:readText')
  },

  /**
   * 读取剪贴板文本
   */
  writeText: (text: string): Promise<any> => {
    return invoke('clipboard:writeText', text)
  },

  /**
   * 读取剪贴板文本
   */
  clear: (): Promise<any> => {
    return invoke('clipboard:clear')
  },

  /**
   * 读取剪贴板文本
   */
  hasText: (): Promise<any> => {
    return invoke('clipboard:hasText')
  },

  /**
   * 写入剪贴板文本
   */
  getFormats: (): Promise<any> => {
    return invoke('clipboard:getFormats')
  },

}
