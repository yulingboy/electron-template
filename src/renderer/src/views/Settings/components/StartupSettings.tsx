import { Switch } from 'antd'
import type { AppSettings } from '@shared/types'

interface SettingsComponentProps {
  settings: AppSettings
  onUpdate: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => Promise<boolean>
}

/**
 * 启动设置组件
 */
export const StartupSettings: React.FC<SettingsComponentProps> = ({ settings, onUpdate }) => {
  return (
    <div className="space-y-6">
      {/* 开机自启 */}
      <div className="p-5 bg-white border border-gray-200 rounded-lg shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-gray-900 mb-1">开机自启</h3>
            <p className="text-sm text-gray-600">开机时自动启动应用</p>
          </div>
          <Switch checked={settings.autoLaunch} onChange={(checked) => onUpdate('autoLaunch', checked)} />
        </div>
      </div>

      {/* 启动时最小化 */}
      {settings.autoLaunch && (
        <div className="p-5 bg-white border border-gray-200 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-gray-900 mb-1">启动时最小化</h3>
              <p className="text-sm text-gray-600">启动时最小化到托盘</p>
            </div>
            <Switch checked={settings.launchMinimized} onChange={(checked) => onUpdate('launchMinimized', checked)} />
          </div>
        </div>
      )}

      {/* 启动悬浮球 */}
      <div className="p-5 bg-white border border-gray-200 rounded-lg shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-gray-900 mb-1">启动悬浮球</h3>
            <p className="text-sm text-gray-600">应用启动时自动打开悬浮球窗口</p>
          </div>
          <Switch checked={settings.openFloatingBall} onChange={(checked) => onUpdate('openFloatingBall', checked)} />
        </div>
      </div>
    </div>
  )
}
