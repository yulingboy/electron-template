/**
 * Tray API
 * 自动生成 - 请勿手动修改
 */

import { invoke } from './interceptor'

export const trayApi = {
  /**
   * 显示托盘
   */
  show: (): Promise<any> => {
    return invoke('tray:show')
  },

  /**
   * 显示托盘
   */
  hide: (): Promise<any> => {
    return invoke('tray:hide')
  },

  /**
   * 显示托盘
   */
  setTooltip: (tooltip: string): Promise<any> => {
    return invoke('tray:setTooltip', tooltip)
  },

}
