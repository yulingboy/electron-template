/**
 * Shortcut API
 * 自动生成 - 请勿手动修改
 */

import { invoke } from './interceptor'
import type { ShortcutConfig, ShortcutInfo } from '@shared/types'

export const shortcutApi = {
  /**
   * 注册全局快捷键
   */
  register: (config: ShortcutConfig): Promise<any> => {
    return invoke('shortcut:register', config)
  },

  /**
   * 注销全局快捷键
   */
  unregister: (id: string): Promise<any> => {
    return invoke('shortcut:unregister', id)
  },

  /**
   * 注销全局快捷键
   */
  unregisterAll: (): Promise<any> => {
    return invoke('shortcut:unregisterAll')
  },

  /**
   * 注销所有全局快捷键
   */
  isRegistered: (accelerator: string): Promise<any> => {
    return invoke('shortcut:isRegistered', accelerator)
  },

  /**
   * 注销所有全局快捷键
   */
  getAll: (): Promise<any> => {
    return invoke('shortcut:getAll')
  },

  /**
   * 获取所有已注册的快捷键
   */
  registerMultiple: (configs: ShortcutConfig[]): Promise<any> => {
    return invoke('shortcut:registerMultiple', configs)
  },

}
