/**
 * Notification API
 * 自动生成 - 请勿手动修改
 */

import { invoke } from './interceptor'
import type { NotificationConfig } from '@shared/types'

export const notificationApi = {
  /**
   * 获取默认图标路径
   */
  show: (config: NotificationConfig): Promise<any> => {
    return invoke('notification:show', config)
  },

  /**
   * showSimple
   */
  showSimple: (title: string, body?: string): Promise<any> => {
    return invoke('notification:showSimple', title, body)
  },

  /**
   * 显示简单通知
   */
  showSuccess: (title: string, body?: string): Promise<any> => {
    return invoke('notification:showSuccess', title, body)
  },

  /**
   * 显示简单通知
   */
  showWarning: (title: string, body?: string): Promise<any> => {
    return invoke('notification:showWarning', title, body)
  },

  /**
   * 显示成功通知
   */
  showError: (title: string, body?: string): Promise<any> => {
    return invoke('notification:showError', title, body)
  },

  /**
   * 显示警告通知
   */
  isSupported: (): Promise<any> => {
    return invoke('notification:isSupported')
  },

}
