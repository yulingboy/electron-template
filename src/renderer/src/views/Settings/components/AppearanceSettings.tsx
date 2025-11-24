import { Slider, ColorPicker } from 'antd'
import type { AppSettings } from '@shared/types'

interface SettingsComponentProps {
  settings: AppSettings
  onUpdate: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => Promise<boolean>
}

/**
 * 外观设置组件
 */
export const AppearanceSettings: React.FC<SettingsComponentProps> = ({ settings, onUpdate }) => {
  // 预设主题颜色
  const presetColors = [
    { label: '拂晓蓝', value: '#1890ff' },
    { label: '薄暮', value: '#F5222D' },
    { label: '火山', value: '#FA541C' },
    { label: '日暮', value: '#FAAD14' },
    { label: '明青', value: '#13C2C2' },
    { label: '极光绿', value: '#52C41A' },
    { label: '极客蓝', value: '#2F54EB' },
    { label: '酱紫', value: '#722ED1' }
  ]

  return (
    <div className="space-y-6">
      {/* 主题颜色 */}
      <div className="p-5 bg-white border border-gray-200 rounded-lg shadow-sm">
        <div className="mb-3">
          <h3 className="text-base font-semibold text-gray-900 mb-1">主题颜色</h3>
          <p className="text-sm text-gray-600">自定义应用的主题色</p>
        </div>
        <div className="flex items-center gap-3">
          <ColorPicker
            value={settings.themeColor}
            onChange={(color) => onUpdate('themeColor', color.toHexString())}
            showText
            size="large"
            presets={[
              {
                label: '预设颜色',
                colors: presetColors.map((c) => c.value)
              }
            ]}
          />
          <div className="flex-1 grid grid-cols-8 gap-2">
            {presetColors.map((color) => (
              <button
                key={color.value}
                onClick={() => onUpdate('themeColor', color.value)}
                className="w-8 h-8 rounded-md border-2 transition-all"
                style={{
                  backgroundColor: color.value,
                  borderColor: settings.themeColor === color.value ? '#000' : 'transparent'
                }}
                title={color.label}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 字体大小 */}
      <div className="p-5 bg-white border border-gray-200 rounded-lg shadow-sm">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-gray-900 mb-1">
            字体大小 <span className="text-primary-color">{settings.fontSize}px</span>
          </h3>
          <p className="text-sm text-gray-600">调整界面文字大小（仅支持双数）</p>
        </div>
        <Slider
          min={12}
          max={20}
          step={2}
          value={settings.fontSize}
          onChange={(value) => onUpdate('fontSize', value)}
          marks={{
            12: '小',
            14: '默认',
            16: '中',
            18: '大',
            20: '特大'
          }}
        />
      </div>
    </div>
  )
}
