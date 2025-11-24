import { useEffect, useState } from 'react'
import { systemApi } from '@renderer/api'
import WindowControlButtons from '@renderer/components/TitleBar/WindowControlButtons'

interface AppInfo {
  name: string
  version: string
  appPath: string
  userDataPath: string
  locale: string
  isPackaged: boolean
}

interface SystemInfo {
  platform: string
  arch: string
  cpuModel: string
  cpuCores: number
  totalMemory: number
  freeMemory: number
  electron: string
  chrome: string
  node: string
  v8: string
}

export default function About() {
  const [appInfo, setAppInfo] = useState<AppInfo | null>(null)
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadInfo()
  }, [])

  const loadInfo = async () => {
    try {
      setLoading(true)
      const [appResult, sysResult] = await Promise.all([
        systemApi.getAppInfo(),
        systemApi.getInfo()
      ])
      setAppInfo(appResult.info)
      setSystemInfo(sysResult.info)
    } catch (error) {
      console.error('获取信息失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const openGithub = () => {
    systemApi.openExternal('https://github.com/yourusername/electron-template')
  }

  const openLicense = () => {
    systemApi.openExternal('https://opensource.org/licenses/MIT')
  }

  if (loading) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin"></div>
          <p className="text-sm text-gray-500">加载中...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full h-screen flex flex-col bg-white">
      {/* 顶部标题栏 */}
      <div className="flex items-center justify-between h-10 px-4 bg-white border-b border-gray-200 flex-shrink-0">
        <div className="flex-1 text-sm font-medium text-gray-900 select-none drag-region">
          关于
        </div>
        <div className="no-drag">
          <WindowControlButtons />
        </div>
      </div>

      {/* 内容区域 */}
      <div className="flex-1 flex flex-col items-center justify-center px-5 py-6 text-center overflow-y-auto">
        {/* 应用图标 */}
        <div className="mb-4 text-indigo-500">
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v12M6 12h12" />
          </svg>
        </div>

        {/* 应用信息 */}
        <h1 className="text-xl font-semibold text-gray-900 mb-1.5">
          {appInfo?.name || 'Electron App'}
        </h1>
        <p className="text-xs text-gray-400 mb-2.5">
          版本 {appInfo?.version || '1.0.0'}
        </p>
        <p className="text-xs text-gray-600 leading-relaxed mb-5 max-w-[320px]">
          基于 Electron + React + TypeScript 的现代化桌面应用模板
        </p>

        {/* 技术栈 */}
        {systemInfo && (
          <div className="flex items-center gap-2.5 mb-5 px-4 py-2.5 bg-gray-50 rounded-lg text-[11px]">
            <div className="flex items-center gap-1.5">
              <span className="text-gray-400">Electron</span>
              <span className="text-gray-900 font-mono font-medium">{systemInfo.electron}</span>
            </div>
            <span className="text-gray-300">•</span>
            <div className="flex items-center gap-1.5">
              <span className="text-gray-400">Chrome</span>
              <span className="text-gray-900 font-mono font-medium">{systemInfo.chrome}</span>
            </div>
            <span className="text-gray-300">•</span>
            <div className="flex items-center gap-1.5">
              <span className="text-gray-400">Node.js</span>
              <span className="text-gray-900 font-mono font-medium">{systemInfo.node}</span>
            </div>
          </div>
        )}

        {/* 链接按钮 */}
        <div className="flex gap-2 mb-5">
          <button
            onClick={openGithub}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white border border-gray-200 rounded-md text-gray-600 text-xs cursor-pointer transition-all hover:bg-gray-50 hover:border-gray-300 hover:text-gray-900 active:scale-[0.98]"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
            </svg>
            GitHub
          </button>
          <button
            onClick={openLicense}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white border border-gray-200 rounded-md text-gray-600 text-xs cursor-pointer transition-all hover:bg-gray-50 hover:border-gray-300 hover:text-gray-900 active:scale-[0.98]"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            MIT License
          </button>
        </div>

        {/* 版权信息 */}
        <div className="text-[10px] text-gray-400">
          © 2025 Your Company · Build with ❤️
        </div>
      </div>

      <style>{`
        .drag-region {
          -webkit-app-region: drag;
        }
        .no-drag {
          -webkit-app-region: no-drag;
        }
      `}</style>
    </div>
  )
}
