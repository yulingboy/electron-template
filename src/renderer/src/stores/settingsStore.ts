import { create } from 'zustand'
import { message } from 'antd'
import { settingsApi } from '@renderer/api'
import type { AppSettings } from '@shared/types'

/**
 * 设置 Store 接口
 */
interface SettingsStore {
  // 状态
  settings: AppSettings | null
  initialized: boolean
  loading: boolean

  // Actions - 包含 IPC 调用的业务逻辑
  loadSettings: () => Promise<boolean>
  updateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => Promise<boolean>
  resetAll: () => Promise<boolean>
  exportSettings: (filePath: string) => Promise<boolean>
  importSettings: (filePath: string) => Promise<boolean>
}

/**
 * 设置 Store - 包含业务逻辑和 IPC 调用
 */
export const useSettingsStore = create<SettingsStore>((set, get) => ({
  // 初始状态
  settings: null,
  initialized: false,
  loading: false,

  // 加载设置
  loadSettings: async () => {
    try {
      const result = await settingsApi.getAllSettings()
      // IPC 返回 { settings: AppSettings }
      set({ settings: result.settings, initialized: true })
      return true
    } catch (error) {
      console.error('[SettingsStore] 加载设置失败:', error)
      set({ initialized: true }) // 即使失败也标记为已初始化，避免无限 loading
      return false
    }
  },

  // 更新单个设置
  updateSetting: async <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    await settingsApi.setSetting(key, value)
    const { settings } = get()
    if (settings) {
      // 立即更新本地状态，不等待广播事件
      set({ settings: { ...settings, [key]: value } })
    }
    message.success('设置已保存')
    return true
  },

  // 重置所有设置
  resetAll: async () => {
    set({ loading: true })
    try {
      await settingsApi.resetAll()
      await get().loadSettings()
      message.success('已重置所有设置')
      return true
    } finally {
      set({ loading: false })
    }
  },

  // 导出设置
  exportSettings: async (filePath: string) => {
    await settingsApi.exportSettings(filePath)
    message.success('设置已导出')
    return true
  },

  // 导入设置
  importSettings: async (filePath: string) => {
    await settingsApi.importSettings(filePath)
    await get().loadSettings()
    message.success('设置已导入')
    return true
  }
}))

// 应用启动时立即加载设置
useSettingsStore.getState().loadSettings().catch(err => {
  console.error('[SettingsStore] 初始化加载设置失败:', err)
})

// 监听主进程的设置变更事件
if (typeof window !== 'undefined' && window.electron?.ipcRenderer) {
  // 注意: preload 中的 on 方法已经剥离了 event 参数，所以第一个参数就是 settings
  window.electron.ipcRenderer.on('settings:changed', (newSettings: AppSettings) => {
    if (newSettings) {
      useSettingsStore.setState({ settings: newSettings, initialized: true })
    }
  })
}
