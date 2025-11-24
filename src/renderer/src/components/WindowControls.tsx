import { useState, useEffect } from 'react'
import { windowApi } from '@renderer/api'

/**
 * 窗口控制栏组件
 * 提供最小化、最大化、关闭等窗口控制功能
 */
const WindowControls = () => {
  const [isMaximized, setIsMaximized] = useState(false)

  useEffect(() => {
    loadWindowInfo()
  }, [])

  const loadWindowInfo = async () => {
    const info = await windowApi.getCurrentWindow()
    setIsMaximized(info?.isMaximized || false)
  }

  const handleMinimize = async () => {
    await windowApi.minimizeWindow()
  }

  const handleMaximize = async () => {
    const result = await windowApi.maximizeWindow()
    setIsMaximized(result.isMaximized || false)
  }

  const handleClose = async () => {
    await windowApi.closeWindow()
  }

  return (
    <div className="window-controls flex items-center gap-2">
      <button onClick={handleMinimize} className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded transition-colors" title="最小化">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <rect x="3" y="7" width="10" height="2" />
        </svg>
      </button>

      <button
        onClick={handleMaximize}
        className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded transition-colors"
        title={isMaximized ? '还原' : '最大化'}
      >
        {isMaximized ? (
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M5 5v2h2V5h6v6h-2v2h4V3H5v2z" />
            <path d="M3 7v8h8V7H3zm6 6H5V9h4v4z" />
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <rect x="3" y="3" width="10" height="10" rx="1" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
        )}
      </button>

      <button onClick={handleClose} className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded transition-colors" title="关闭">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <path d="M3.757 3.757L8 8l4.243-4.243 1.414 1.414L9.414 9.414l4.243 4.243-1.414 1.414L8 10.828l-4.243 4.243-1.414-1.414L6.586 9.414 2.343 5.17z" />
        </svg>
      </button>
    </div>
  )
}

export default WindowControls
