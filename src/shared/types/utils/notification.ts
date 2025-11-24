/**
 * 通知相关的类型定义
 */

import type { NativeImage } from 'electron'

/**
 * 通知配置接口
 */
export interface NotificationConfig {
  title: string
  body?: string
  subtitle?: string
  icon?: string | NativeImage
  silent?: boolean
  urgency?: 'normal' | 'critical' | 'low'
  timeoutType?: 'default' | 'never'
}

/**
 * 通知选项（扩展）
 */
export interface NotificationOptions extends NotificationConfig {
  id?: string
  actions?: NotificationAction[]
  closeButtonText?: string
  hasReply?: boolean
  replyPlaceholder?: string
  sound?: string
  toastXml?: string
}

/**
 * 通知操作
 */
export interface NotificationAction {
  type: 'button'
  text: string
}

/**
 * 通知事件
 */
export interface NotificationEvent {
  type: 'click' | 'close' | 'reply' | 'action'
  id?: string
  actionIndex?: number
  reply?: string
}

