import { useState, useEffect } from 'react'
import { windowApi } from '@renderer/api'

/**
 * 窗口控制按钮组件
 * 提供最小化、最大化、关闭按钮
 */
const WindowControlButtons = () => {
  const [isMaximized, setIsMaximized] = useState(false)
  const [isMaximizable, setIsMaximizable] = useState(true)
  const [isMinimizable, setIsMinimizable] = useState(true)

  useEffect(() => {
    loadWindowState()
  }, [])

  const loadWindowState = async () => {
    const info = await windowApi.getCurrentWindow()
    setIsMaximized(info?.isMaximized || false)
    setIsMaximizable(info?.isMaximizable ?? true)
    setIsMinimizable(info?.isMinimizable ?? true)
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
    <div className="flex items-center gap-1">
      {isMinimizable && (
        <button onClick={handleMinimize} className="w-10 h-10 flex items-center justify-center hover:bg-white/20 rounded transition-colors" title="最小化">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <rect x="1" y="5" width="10" height="2" fill="currentColor" />
          </svg>
        </button>
      )}

      {isMaximizable && (
        <button
          onClick={handleMaximize}
          className="w-10 h-10 flex items-center justify-center hover:bg-white/20 rounded transition-colors"
          title={isMaximized ? '还原' : '最大化'}
        >
          {isMaximized ? (
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <rect x="1" y="2" width="8" height="8" stroke="currentColor" strokeWidth="1.5" fill="none" />
              <path d="M3 2V1H11V9H10" stroke="currentColor" strokeWidth="1.5" fill="none" />
            </svg>
          ) : (
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <rect x="1" y="1" width="10" height="10" stroke="currentColor" strokeWidth="1.5" fill="none" />
            </svg>
          )}
        </button>
      )}

      <button onClick={handleClose} className="w-10 h-10 flex items-center justify-center hover:bg-red-600 rounded transition-colors" title="关闭">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M1 1L11 11M11 1L1 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  )
}

export default WindowControlButtons
