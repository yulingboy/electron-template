import { Switch } from 'antd'
import type { AppSettings } from '@shared/types'

interface SettingsComponentProps {
  settings: AppSettings
  onUpdate: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => Promise<boolean>
}

/**
 * 窗口设置组件
 */
export const WindowSettings: React.FC<SettingsComponentProps> = ({ settings, onUpdate }) => {
  return (
    <div className="space-y-6">
      {/* 记住窗口大小 */}
      <div className="p-5 bg-white border border-gray-200 rounded-lg shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-gray-900 mb-1">记住窗口大小</h3>
            <p className="text-sm text-gray-600">记住关闭时的窗口大小</p>
          </div>
          <Switch checked={settings.rememberWindowSize} onChange={(checked) => onUpdate('rememberWindowSize', checked)} />
        </div>
      </div>

      {/* 记住窗口位置 */}
      <div className="p-5 bg-white border border-gray-200 rounded-lg shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-gray-900 mb-1">记住窗口位置</h3>
            <p className="text-sm text-gray-600">记住关闭时的窗口位置</p>
          </div>
          <Switch checked={settings.rememberWindowPosition} onChange={(checked) => onUpdate('rememberWindowPosition', checked)} />
        </div>
      </div>

      {/* 窗口置顶 */}
      <div className="p-5 bg-white border border-gray-200 rounded-lg shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-gray-900 mb-1">窗口置顶</h3>
            <p className="text-sm text-gray-600">窗口始终显示在最前面</p>
          </div>
          <Switch checked={settings.alwaysOnTop} onChange={(checked) => onUpdate('alwaysOnTop', checked)} />
        </div>
      </div>
    </div>
  )
}
