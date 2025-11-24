/**
 * 窗口管理模块统一导出
 */

// 导出管理器和类（主要接口）
export { windowManager, WindowManager } from './manager'

// 导出窗口池
export { WindowPool } from './pool'

// 导出窗口状态管理器
export { windowStateManager } from './state'

// 导出控制器
export { WindowController } from './controller'

// 导出类型
export { WindowType } from '@shared/types'
export type { WindowConfig, WindowInfo } from '@shared/types'
