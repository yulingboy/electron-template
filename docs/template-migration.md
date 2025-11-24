# 模板通用化改造说明

## 📋 改造概述

将项目从 **DevHub** 业务应用改造为通用 **Electron Template** 模板，移除所有特定业务逻辑和文案，使其成为一个开箱即用的 Electron 应用开发模板。

## ✅ 改造内容

### 1. 项目配置文件

#### package.json
- `name`: `dev-hub` → `electron-template`
- 保持所有依赖和脚本配置不变

#### electron-builder.yml
- `productName`: `dev-hub` → `electron-template`
- `win.executableName`: `dev-hub` → `electron-template`

#### dev-app-update.yml
- `updaterCacheDirName`: `dev-hub-updater` → `electron-template-updater`

#### README.md
- 项目标题: `dev-hub` → `Electron Template`

### 2. 应用界面文案

#### 标题栏 (TitleBarContent.tsx)
- 应用名称: `Dev Hub` → `Electron App`
- 副标题: `多窗口管理示例` → `现代化桌面应用模板`

#### 首页欢迎横幅 (WelcomeBanner.tsx)
- 欢迎标题: `欢迎使用 Dev Hub` → `欢迎使用 Electron 应用`
- 描述文案: `一站式开发者工具集合，让开发更高效` → `基于 React + TypeScript + Vite 构建的现代化桌面应用`

#### 功能特性卡片 (FeatureCards.tsx)
从业务特性改为模板特性：

| 原特性 | 新特性 |
|--------|--------|
| 高性能 | 开箱即用 |
| 安全可靠 | TypeScript |
| IPC 通信 | 现代技术栈 |
| 数据管理 | 完整功能 |
| 灵活配置 | 模块化设计 |
| 系统集成 | 最佳实践 |

#### 快捷操作 (QuickActions.tsx)
- 外部链接从 `GitHub` → `Electron 文档`
- 外部链接从 `electron-vite.org` → `Vite 文档`

### 3. 系统功能文案

#### 对话框 (dialog.ts)
- 关于对话框标题: `Dev Hub` → `Electron App`
- 关于对话框消息: `Dev Hub` → `Electron App`

#### 托盘 (tray/manager.ts)
- 托盘提示: `Dev Hub` → `Electron App`

## 🎯 保留内容

以下核心功能和架构完整保留：

### 技术栈
- ✅ Electron 38
- ✅ React 19
- ✅ TypeScript
- ✅ Vite 7
- ✅ Ant Design 5
- ✅ Tailwind CSS 4
- ✅ Zustand

### 核心功能
- ✅ 窗口管理系统
- ✅ IPC 通信机制
- ✅ 数据库管理 (LowDB)
- ✅ 缓存管理
- ✅ 托盘功能
- ✅ 系统通知
- ✅ 剪贴板操作
- ✅ 文件对话框
- ✅ 日志系统
- ✅ 错误处理
- ✅ 开机自启
- ✅ 自动更新
- ✅ 设置管理
- ✅ 主题切换

### 项目结构
```
src/
├── main/           # 主进程
│   ├── libs/       # 核心库（窗口、数据库、缓存等）
│   ├── modules/    # 功能模块
│   └── utils/      # 工具函数
├── preload/        # 预加载脚本
├── renderer/       # 渲染进程
│   └── src/
│       ├── api/    # API 封装
│       ├── components/  # 通用组件
│       ├── hooks/  # 自定义 Hooks
│       ├── views/  # 页面视图
│       └── stores/ # 状态管理
└── shared/         # 共享类型和常量
```

## 📦 文件变更清单

### 修改的文件 (11个)
1. `package.json` - 项目名称
2. `electron-builder.yml` - 产品名称和可执行文件名
3. `dev-app-update.yml` - 更新器缓存目录名
4. `README.md` - 项目标题
5. `src/renderer/src/components/TitleBar/TitleBarContent.tsx` - 标题栏文案
6. `src/renderer/src/views/Home/components/WelcomeBanner.tsx` - 欢迎横幅
7. `src/renderer/src/views/Home/components/FeatureCards.tsx` - 功能特性
8. `src/renderer/src/views/Home/components/QuickActions.tsx` - 快捷操作
9. `src/renderer/src/views/Home/index.tsx` - 首页标题
10. `src/main/utils/dialog.ts` - 对话框文案
11. `src/main/libs/tray/manager.ts` - 托盘提示

### 更新的文档 (2个)
1. `src/renderer/src/views/Home/README.md` - 首页说明
2. `docs/home-refactor-summary.md` - 重构总结

## 🚀 使用说明

### 快速开始

1. **克隆项目**
```bash
git clone <repository-url>
cd electron-template
```

2. **安装依赖**
```bash
pnpm install
```

3. **开发运行**
```bash
pnpm dev
```

4. **构建打包**
```bash
# Windows
pnpm build:win

# macOS
pnpm build:mac

# Linux
pnpm build:linux
```

### 自定义应用

#### 1. 修改应用信息
编辑 `package.json`:
```json
{
  "name": "your-app-name",
  "version": "1.0.0",
  "description": "Your app description"
}
```

#### 2. 修改产品名称
编辑 `electron-builder.yml`:
```yaml
appId: com.yourcompany.app
productName: YourAppName
```

#### 3. 修改界面文案
- 标题栏: `src/renderer/src/components/TitleBar/TitleBarContent.tsx`
- 欢迎页: `src/renderer/src/views/Home/components/WelcomeBanner.tsx`
- 功能特性: `src/renderer/src/views/Home/components/FeatureCards.tsx`

#### 4. 替换应用图标
- Windows: `build/icon.ico`
- macOS/Linux: `resources/icon.png`

#### 5. 配置自动更新
编辑 `electron-builder.yml` 和 `dev-app-update.yml` 中的更新服务器地址

## 🎨 模板特性

### 开箱即用
- 完整的项目架构和配置
- 预配置的开发环境
- 内置常用功能模块

### TypeScript 支持
- 全栈 TypeScript
- 严格类型检查
- 完善的类型定义

### 现代技术栈
- React 19 最新特性
- Vite 7 极速构建
- Electron 38 稳定版
- Ant Design 5 组件库

### 完整功能
- 多窗口管理
- IPC 通信
- 数据持久化
- 系统集成
- 自动更新

### 模块化设计
- 清晰的代码结构
- 功能模块化
- 易于维护和扩展

### 最佳实践
- 遵循 Electron 安全准则
- React Hooks 最佳实践
- TypeScript 严格模式
- ESLint + Prettier 代码规范

## 📖 相关文档

- [Electron 官方文档](https://www.electronjs.org/)
- [React 官方文档](https://react.dev/)
- [Vite 官方文档](https://vitejs.dev/)
- [Ant Design 文档](https://ant.design/)
- [TypeScript 文档](https://www.typescriptlang.org/)

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request 来完善这个模板！

## 📄 许可证

MIT License

---

**改造完成时间**: 2025年11月22日  
**改造文件数**: 13个  
**代码质量**: ✅ 无编译错误  
**状态**: ✅ 可立即使用
