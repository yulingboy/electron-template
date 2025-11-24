/**
 * Window API
 * 自动生成 - 请勿手动修改
 */

import { invoke } from './interceptor'
import type { WindowConfig, WindowPoolConfig } from '@shared/types'

export const windowApi = {
  /**
   * 创建窗口
   */
  createWindow: (config: Partial<WindowConfig>): Promise<any> => {
    return invoke('window:createWindow', config)
  },

  /**
   * 关闭窗口
   */
  closeWindow: (windowId?: number): Promise<any> => {
    return invoke('window:closeWindow', windowId)
  },

  /**
   * 关闭窗口
   */
  focusWindow: (windowId: number): Promise<any> => {
    return invoke('window:focusWindow', windowId)
  },

  /**
   * 聚焦窗口
   */
  minimizeWindow: (): Promise<any> => {
    return invoke('window:minimizeWindow')
  },

  /**
   * 聚焦窗口
   */
  maximizeWindow: (): Promise<any> => {
    return invoke('window:maximizeWindow')
  },

  /**
   * 最大化/还原窗口
   */
  getCurrentWindow: (): Promise<any> => {
    return invoke('window:getCurrentWindow')
  },

  /**
   * 获取主窗口 ID
   */
  getMainId: (): Promise<any> => {
    return invoke('window:getMainId')
  },

  /**
   * 获取主窗口ID
   */
  openAbout: (): Promise<any> => {
    return invoke('window:openAbout')
  },

  /**
   * 获取主窗口ID
   */
  openFloatingBall: (): Promise<any> => {
    return invoke('window:openFloatingBall')
  },

  /**
   * 打开悬浮球窗口
   */
  moveWindow: (deltaX: number, deltaY: number): Promise<any> => {
    return invoke('window:moveWindow', deltaX, deltaY)
  },

  /**
   * 获取所有窗口信息
   */
  getAllWindows: (): Promise<any> => {
    return invoke('window:getAllWindows')
  },

  /**
   * 获取所有窗口
   */
  getCount: (): Promise<any> => {
    return invoke('window:getCount')
  },

  /**
   * 获取所有窗口
   */
  getInfo: (windowId: number): Promise<any> => {
    return invoke('window:getInfo', windowId)
  },

  /**
   * 获取窗口信息
   */
  exists: (windowId: number): Promise<any> => {
    return invoke('window:exists', windowId)
  },

  /**
   * 检查窗口是否存在
   */
  initPool: (config?: WindowPoolConfig): Promise<any> => {
    return invoke('window:initPool', config)
  },

  /**
   * 检查窗口是否存在
   */
  disablePool: (): Promise<any> => {
    return invoke('window:disablePool')
  },

  /**
   * 初始化窗口池
   */
  getPoolState: (): Promise<any> => {
    return invoke('window:getPoolState')
  },

  /**
   * 禁用窗口池
   */
  getPooledWindows: (): Promise<any> => {
    return invoke('window:getPooledWindows')
  },

  /**
   * 获取窗口池状态
   */
  updatePoolConfig: (config: Partial<WindowPoolConfig>): Promise<any> => {
    return invoke('window:updatePoolConfig', config)
  },

  /**
   * 获取池化窗口列表
   */
  cleanupPool: (): Promise<any> => {
    return invoke('window:cleanupPool')
  },

}
