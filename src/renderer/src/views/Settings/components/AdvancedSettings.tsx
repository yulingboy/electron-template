import { Switch, Alert } from 'antd'
import type { AppSettings } from '@shared/types'

interface SettingsComponentProps {
  settings: AppSettings
  onUpdate: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => Promise<boolean>
}

/**
 * 高级设置组件
 */
export const AdvancedSettings: React.FC<SettingsComponentProps> = ({ settings, onUpdate }) => {
  return (
    <div className="space-y-6">
      {/* 硬件加速 */}
      <div className="p-5 bg-white border border-gray-200 rounded-lg shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-semibold text-gray-900 mb-1">硬件加速</h3>
            <p className="text-sm text-gray-600">使用 GPU 加速渲染</p>
          </div>
          <Switch checked={settings.hardwareAcceleration} onChange={(checked) => onUpdate('hardwareAcceleration', checked)} />
        </div>
        <Alert message="修改此设置需要重启应用才能生效" type="warning" showIcon />
      </div>

      {/* 开发者工具 */}
      <div className="p-5 bg-white border border-gray-200 rounded-lg shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-semibold text-gray-900 mb-1">开发者工具</h3>
            <p className="text-sm text-gray-600">启用开发者工具</p>
          </div>
          <Switch checked={settings.enableDevTools} onChange={(checked) => onUpdate('enableDevTools', checked)} />
        </div>
        <Alert message="此功能仅在开发模式下可用" type="info" showIcon />
      </div>
    </div>
  )
}
