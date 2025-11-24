import type { IpcMainInvokeEvent } from 'electron'
import { dialog, BrowserWindow } from 'electron'
import type { DialogConfig, FileFilter } from '@shared/types'
import { IpcController, IpcHandler } from '../../ipc'
import { windowManager } from '../../window/manager'

/**
 * 对话框模块 IPC 控制器
 */
@IpcController()
export class DialogController {
  /**
   * 显示信息对话框
   */
  @IpcHandler({ operation: '显示信息对话框' })
  async showInfo(_event: IpcMainInvokeEvent, config: DialogConfig) {
    const parentWindow = BrowserWindow.getFocusedWindow() || BrowserWindow.getAllWindows()[0]
    const result = await dialog.showMessageBox(parentWindow, {
      type: 'info',
      title: config.title || '信息',
      message: config.message || '',
      detail: config.detail,
      buttons: config.buttons || ['确定'],
      defaultId: config.defaultId || 0,
      cancelId: config.cancelId
    })
    return { response: result.response }
  }

  /**
   * 显示警告对话框
   */
  @IpcHandler({ operation: '显示警告对话框' })
  async showWarning(_event: IpcMainInvokeEvent, config: DialogConfig) {
    const parentWindow = BrowserWindow.getFocusedWindow() || BrowserWindow.getAllWindows()[0]
    const result = await dialog.showMessageBox(parentWindow, {
      type: 'warning',
      title: config.title || '警告',
      message: config.message || '',
      detail: config.detail,
      buttons: config.buttons || ['确定'],
      defaultId: config.defaultId || 0,
      cancelId: config.cancelId
    })
    return { response: result.response }
  }

  /**
   * 显示错误对话框
   */
  @IpcHandler({ operation: '显示错误对话框' })
  async showError(_event: IpcMainInvokeEvent, config: DialogConfig) {
    const parentWindow = windowManager.getMainWindow() || BrowserWindow.getFocusedWindow() || BrowserWindow.getAllWindows()[0]
    const result = await dialog.showMessageBox(parentWindow || undefined, {
      type: 'error',
      title: config.title || '错误',
      message: config.message || '',
      detail: config.detail,
      buttons: config.buttons || ['确定'],
      defaultId: config.defaultId || 0,
      cancelId: config.cancelId
    })
    return { response: result.response }
  }

  /**
   * 显示确认对话框
   */
  @IpcHandler({ operation: '显示确认对话框' })
  async showConfirm(_event: IpcMainInvokeEvent, config: DialogConfig) {
    const parentWindow = BrowserWindow.getFocusedWindow() || BrowserWindow.getAllWindows()[0]
    const result = await dialog.showMessageBox(parentWindow, {
      type: 'question',
      title: config.title || '确认',
      message: config.message || '',
      detail: config.detail,
      buttons: config.buttons || ['取消', '确定'],
      defaultId: config.defaultId || 1,
      cancelId: config.cancelId || 0
    })
    return { confirmed: result.response === (config.defaultId || 1) }
  }

  /**
   * 显示打开文件对话框
   */
  @IpcHandler({ operation: '显示打开文件对话框' })
  async showOpenFile(
    _event: IpcMainInvokeEvent,
    options: { title?: string; filters?: FileFilter[]; multiSelections?: boolean }
  ) {
    const parentWindow = BrowserWindow.getFocusedWindow() || BrowserWindow.getAllWindows()[0]
    const result = await dialog.showOpenDialog(parentWindow, {
      title: options.title || '选择文件',
      filters: options.filters || [{ name: '所有文件', extensions: ['*'] }],
      properties: options.multiSelections ? ['openFile', 'multiSelections'] : ['openFile']
    })
    return { filePaths: result.canceled ? [] : result.filePaths }
  }

  /**
   * 显示打开文件夹对话框
   */
  @IpcHandler({ operation: '显示打开文件夹对话框' })
  async showOpenFolder(
    _event: IpcMainInvokeEvent,
    options: { title?: string; multiSelections?: boolean }
  ) {
    const parentWindow = BrowserWindow.getFocusedWindow() || BrowserWindow.getAllWindows()[0]
    const result = await dialog.showOpenDialog(parentWindow, {
      title: options.title || '选择文件夹',
      properties: options.multiSelections ? ['openDirectory', 'multiSelections'] : ['openDirectory']
    })
    return { filePaths: result.canceled ? [] : result.filePaths }
  }

  /**
   * 显示保存文件对话框
   */
  @IpcHandler({ operation: '显示保存文件对话框' })
  async showSaveFile(
    _event: IpcMainInvokeEvent,
    options: { title?: string; defaultPath?: string; filters?: FileFilter[] }
  ) {
    const parentWindow = BrowserWindow.getFocusedWindow() || BrowserWindow.getAllWindows()[0]
    const result = await dialog.showSaveDialog(parentWindow, {
      title: options.title || '保存文件',
      defaultPath: options.defaultPath,
      filters: options.filters || [{ name: '所有文件', extensions: ['*'] }]
    })
    return { filePath: result.canceled ? null : result.filePath || null }
  }
}
