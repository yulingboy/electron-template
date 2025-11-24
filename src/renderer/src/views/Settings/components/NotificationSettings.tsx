import { Switch } from 'antd'
import type { AppSettings } from '@shared/types'

interface SettingsComponentProps {
  settings: AppSettings
  onUpdate: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => Promise<boolean>
}

/**
 * 通知设置组件
 */
export const NotificationSettings: React.FC<SettingsComponentProps> = ({ settings, onUpdate }) => {
  return (
    <div className="space-y-6">
      {/* 启用通知 */}
      <div className="p-5 bg-white border border-gray-200 rounded-lg shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-gray-900 mb-1">启用通知</h3>
            <p className="text-sm text-gray-600">允许应用显示系统通知</p>
          </div>
          <Switch checked={settings.enableNotifications} onChange={(checked) => onUpdate('enableNotifications', checked)} />
        </div>
      </div>

      {/* 通知提示音 */}
      {settings.enableNotifications && (
        <div className="p-5 bg-white border border-gray-200 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-gray-900 mb-1">通知提示音</h3>
              <p className="text-sm text-gray-600">显示通知时播放提示音</p>
            </div>
            <Switch checked={settings.notificationSound} onChange={(checked) => onUpdate('notificationSound', checked)} />
          </div>
        </div>
      )}
    </div>
  )
}
