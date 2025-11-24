import WindowControlButtons from './WindowControlButtons'
import TitleBarContent from './TitleBarContent'

/**
 * 自定义标题栏组件
 * 支持窗口拖拽功能
 */
const TitleBar = () => {
  return (
    <div className="h-full flex items-center justify-between px-4 bg-primary-gradient text-white select-none">
      {/* 可拖拽区域 */}
      <div className="flex-1 h-full flex items-center drag-region">
        <TitleBarContent />
      </div>

      {/* 窗口控制按钮（不可拖拽） */}
      <div className="no-drag">
        <WindowControlButtons />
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

export default TitleBar
