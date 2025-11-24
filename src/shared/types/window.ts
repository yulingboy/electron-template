/**
 * 窗口相关类型定义
 */

import type { BrowserWindowConstructorOptions } from 'electron'

/**
 * 窗口类型枚举
 */
export enum WindowType {
  /** 主窗口 */
  MAIN = 'main',
  /** 设置窗口 */
  SETTINGS = 'settings',
  /** 关于窗口 */
  ABOUT = 'about',
  /** 悬浮球窗口 */
  FLOATING_BALL = 'floatingBall',
  /** 自定义窗口 */
  CUSTOM = 'custom'
}

/**
 * 窗口配置接口
 */
export interface WindowConfig extends Partial<BrowserWindowConstructorOptions> {
  /** 窗口类型 */
  type?: WindowType
  /** 窗口标识 */
  id?: number
  /** 路由路径 */
  route?: string
  /** 是否为单例窗口 */
  singleton?: boolean
  /** 是否使用窗口池 */
  usePool?: boolean
}

/**
 * 窗口信息接口
 */
export interface WindowInfo {
  /** 窗口 ID */
  id: number
  /** 窗口类型 */
  type: WindowType
  /** 窗口实例 */
  window: any // BrowserWindow, 使用 any 避免循环依赖
  /** 创建时间 */
  createdAt: Date
}

/**
 * 窗口状态信息
 */
export interface WindowStateInfo {
  /** 窗口 ID */
  id: number
  /** 窗口类型 */
  type?: WindowType
  /** 是否可见 */
  isVisible: boolean
  /** 是否最小化 */
  isMinimized: boolean
  /** 是否最大化 */
  isMaximized: boolean
  /** 是否全屏 */
  isFullScreen: boolean
  /** 是否聚焦 */
  isFocused: boolean
  /** 是否可最小化 */
  isMinimizable?: boolean
  /** 是否可最大化 */
  isMaximizable?: boolean
  /** 窗口位置和大小 */
  bounds: {
    x: number
    y: number
    width: number
    height: number
  }
}
