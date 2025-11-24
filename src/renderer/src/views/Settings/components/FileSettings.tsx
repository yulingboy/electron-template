import { Input, Button, Switch, Slider } from 'antd'
import { FolderOpenOutlined } from '@ant-design/icons'
import { dialogApi } from '@renderer/api'
import type { AppSettings } from '@shared/types'

interface SettingsComponentProps {
  settings: AppSettings
  onUpdate: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => Promise<boolean>
}

/**
 * 文件设置组件
 */
export const FileSettings: React.FC<SettingsComponentProps> = ({ settings, onUpdate }) => {
  const handleSelectPath = async () => {
    const result = await dialogApi.showOpenFolder({ 
      title: '选择默认保存路径'
    })
    if (result.filePaths && result.filePaths.length > 0) {
      await onUpdate('defaultSavePath', result.filePaths[0])
    }
  }

  return (
    <div className="space-y-6">
      {/* 默认保存路径 */}
      <div className="p-5 bg-white border border-gray-200 rounded-lg shadow-sm">
        <div className="mb-3">
          <h3 className="text-base font-semibold text-gray-900 mb-1">默认保存路径</h3>
          <p className="text-sm text-gray-600">文件的默认保存位置</p>
        </div>
        <div className="flex gap-2">
          <Input value={settings.defaultSavePath} readOnly size="large" className="flex-1" />
          <Button type="primary" icon={<FolderOpenOutlined />} size="large" onClick={handleSelectPath}>
            选择
          </Button>
        </div>
      </div>

      {/* 自动保存 */}
      <div className="p-5 bg-white border border-gray-200 rounded-lg shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-gray-900 mb-1">自动保存</h3>
            <p className="text-sm text-gray-600">启用自动保存功能</p>
          </div>
          <Switch checked={settings.autoSave} onChange={(checked) => onUpdate('autoSave', checked)} />
        </div>
      </div>

      {/* 自动保存间隔 */}
      {settings.autoSave && (
        <div className="p-5 bg-white border border-gray-200 rounded-lg shadow-sm">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-gray-900 mb-1">
              自动保存间隔 <span className="text-primary-color">{settings.autoSaveInterval} 秒</span>
            </h3>
            <p className="text-sm text-gray-600">设置自动保存的时间间隔</p>
          </div>
          <Slider
            min={60}
            max={600}
            step={30}
            value={settings.autoSaveInterval}
            onChange={(value) => onUpdate('autoSaveInterval', value)}
            marks={{
              60: '1分钟',
              300: '5分钟',
              600: '10分钟'
            }}
          />
        </div>
      )}
    </div>
  )
}
