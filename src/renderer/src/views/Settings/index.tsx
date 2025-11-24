import { useEffect } from 'react'
import { Button, Tabs, Spin, Modal } from 'antd'
import { ImportOutlined, ExportOutlined, ReloadOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { useSettingsStore } from '@renderer/stores/settingsStore'
import { dialogApi } from '@renderer/api'
import { AppearanceSettings, FileSettings, StartupSettings, WindowSettings, NotificationSettings, AdvancedSettings, CacheSettings, LogSettings } from './components'

/**
 * 设置页面
 */
const SettingsPage = () => {
  const { 
    settings, 
    initialized, 
    loading,
    loadSettings, 
    updateSetting, 
    resetAll,
    exportSettings,
    importSettings
  } = useSettingsStore()

  // 初始化加载设置
  useEffect(() => {
    if (!initialized) {
      loadSettings()
    }
  }, [initialized, loadSettings])

  // 重置所有设置
  const handleResetAll = () => {
    Modal.confirm({
      title: '重置所有设置',
      icon: <ExclamationCircleOutlined />,
      content: '确定要将所有设置恢复为默认值吗?此操作无法撤销。',
      okText: '确定',
      okType: 'danger',
      cancelText: '取消',
      onOk: () => resetAll()
    })
  }

  // 导出设置
  const handleExport = async () => {
    const dialogResult = await dialogApi.showSaveFile({
      title: '导出设置',
      defaultPath: 'settings.json',
      filters: [{ name: 'JSON 文件', extensions: ['json'] }]
    })

    if (dialogResult?.filePath) {
      await exportSettings(dialogResult.filePath)
    }
  }

  // 导入设置
  const handleImport = async () => {
    const dialogResult = await dialogApi.showOpenFile({
      title: '导入设置',
      filters: [{ name: 'JSON 文件', extensions: ['json'] }]
    })

    if (dialogResult?.filePaths && dialogResult.filePaths.length > 0) {
      await importSettings(dialogResult.filePaths[0])
    }
  }

  if (!settings) {
    return (
      <div className="h-full flex items-center justify-center">
        <Spin size="large" tip="加载设置中..." />
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col bg-gray-50">
      <div className="max-w-5xl mx-auto w-full px-6 pt-6 pb-0 flex-shrink-0">
        {/* 页面标题和操作按钮 */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">应用设置</h1>
            <p className="text-sm text-gray-600 mt-1">自定义您的应用体验</p>
          </div>
          <div className="flex gap-2">
            <Button icon={<ImportOutlined />} onClick={handleImport}>
              导入设置
            </Button>
            <Button icon={<ExportOutlined />} onClick={handleExport}>
              导出设置
            </Button>
            <Button icon={<ReloadOutlined />} danger loading={loading} onClick={handleResetAll}>
              重置所有
            </Button>
          </div>
        </div>
      </div>

      {/* 设置标签页 */}
      <div className="flex-1 overflow-hidden max-w-5xl mx-auto w-full px-6">
        <Tabs
          size="large"
          className="h-full [&_.ant-tabs-content-holder]:overflow-auto"
          items={[
            {
              key: 'appearance',
              label: '外观',
              children: <AppearanceSettings settings={settings} onUpdate={updateSetting} />
            },
            {
              key: 'files',
              label: '文件',
              children: <FileSettings settings={settings} onUpdate={updateSetting} />
            },
            {
              key: 'startup',
              label: '启动',
              children: <StartupSettings settings={settings} onUpdate={updateSetting} />
            },
            {
              key: 'window',
              label: '窗口',
              children: <WindowSettings settings={settings} onUpdate={updateSetting} />
            },
            {
              key: 'notifications',
              label: '通知',
              children: <NotificationSettings settings={settings} onUpdate={updateSetting} />
            },
            {
              key: 'cache',
              label: '缓存',
              children: <CacheSettings settings={settings} onUpdate={updateSetting} />
            },
            {
              key: 'logs',
              label: '日志',
              children: <LogSettings settings={settings} onUpdate={updateSetting} />
            },
            {
              key: 'advanced',
              label: '高级',
              children: <AdvancedSettings settings={settings} onUpdate={updateSetting} />
            }
          ]}
        />
      </div>
    </div>
  )
}

export default SettingsPage
