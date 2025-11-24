import type { IpcMainInvokeEvent } from 'electron'
import { clipboard } from 'electron'
import { IpcController, IpcHandler } from '../../ipc'

/**
 * 剪贴板模块 IPC 控制器
 */
@IpcController()
export class ClipboardController {
  @IpcHandler({ operation: '读取剪贴板文本', logError: false })
  async readText(_event: IpcMainInvokeEvent) {
    return { text: clipboard.readText() }
  }

  @IpcHandler({ operation: '写入剪贴板文本' })
  async writeText(_event: IpcMainInvokeEvent, text: string) {
    clipboard.writeText(text)
    return true
  }

  @IpcHandler({ operation: '清空剪贴板' })
  async clear(_event: IpcMainInvokeEvent) {
    clipboard.clear()
    return true
  }

  @IpcHandler({ operation: '检查是否有文本', logError: false })
  async hasText(_event: IpcMainInvokeEvent) {
    return { hasText: clipboard.has('text/plain') }
  }

  @IpcHandler({
    operation: '获取可用格式',
    logError: false
  })
  async getFormats(_event: IpcMainInvokeEvent) {
    return { formats: clipboard.availableFormats() }
  }
}
