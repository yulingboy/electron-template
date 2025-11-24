# 更新日志

## [未发布] - 2025-11-01

### ✨ 新增功能

#### Host 管理模块（简化版）

- ✅ 直接管理系统 hosts 文件
- ✅ 支持增删改查 Host 条目
- ✅ 一键启用/禁用条目
- ✅ **自动保存** - 所有操作立即生效
- ✅ **自动备份** - 首次修改自动创建备份
- ✅ 权限检测和提示
- ✅ Drawer 抽屉编辑界面
- ✅ Card 卡片列表展示
- ✅ 侧边栏添加 "Host 管理" 菜单

**技术细节：**

- 只有 3 个 IPC 方法（GET, SAVE, RESTORE）
- 直接解析系统 hosts 文件
- 4 个字段：IP、域名、状态、备注
- 自动保存机制，修改即生效
- 6 个文件，约 730 行代码

### 🔧 优化改进

#### 主题系统简化

- ❌ 移除深色/浅色模式切换
- ✅ 保留主题颜色（品牌色）自定义
- ✅ 保留字体大小调整
- ✅ 简化 CSS 变量定义
- ✅ 优化 UI 组件样式

**技术细节：**

- 代码量减少约 125 行
- CSS 文件从 113 行减少到 37 行
- useTheme Hook 从 130 行减少到 85 行

### 🐛 Bug 修复

#### TypeScript 类型错误

- ✅ 修复 Logger 模块类型导出冲突
- ✅ 移除未使用的类型声明
- ✅ 修复 ErrorBoundary 未使用的导入
- ✅ 清理所有 theme 相关遗留代码

#### 样式问题

- ✅ 修复设置页面在深色背景下的显示问题
- ✅ 统一使用 Tailwind 原生类名
- ✅ 添加卡片阴影效果

### 📦 打包优化

- ✅ 成功生成 Windows 安装程序 (106 MB)
- ✅ 通过所有类型检查
- ✅ 生成 ASAR 资源包
- ✅ 支持自动更新（需配置服务器）

---

## 📊 变更统计

### 新增文件

- `src/shared/types/host.ts`
- `src/shared/types/channels/host.ts`
- `src/main/utils/host-simple.ts`
- `src/main/ipc/host-simple.ts`
- `src/preload/api/host-simple.ts`
- `src/renderer/src/views/Host/simple/index.tsx`
- `docs/HOST_MODULE_SIMPLE_GUIDE.md`
- `docs/HOST_MODULE_SIMPLE_SUMMARY.md`
- `docs/HOST_QUICK_START.md`
- `docs/THEME_COLOR_GUIDE.md`
- `docs/THEME_SIMPLIFICATION.md`
- `BUILD_REPORT.md`
- `CHANGELOG.md`

### 修改文件

- `src/main/utils/logger.ts`
- `src/main/utils/settings.ts`
- `src/main/ipc/index.ts`
- `src/main/ipc/settings.ts`
- `src/preload/api/logger.ts`
- `src/preload/index.ts`
- `src/preload/index.d.ts`
- `src/renderer/src/App.tsx`
- `src/renderer/src/hooks/useTheme.ts`
- `src/renderer/src/assets/base.css`
- `src/renderer/src/components/ErrorBoundary/index.tsx`
- `src/renderer/src/router/index.tsx`
- `src/renderer/src/layouts/sidebar/index.tsx`
- `src/renderer/src/views/Settings/types.ts`
- `src/renderer/src/views/Settings/index.tsx`
- `src/renderer/src/views/Settings/components/*.tsx` (所有设置组件)
- `src/shared/types/channels/index.ts`

### 删除文件

- `docs/THEME_GUIDE.md`

---

## 🎯 下一步计划

### 待开发功能

- [ ] Host 配置分组功能
- [ ] 批量操作支持
- [ ] 配置搜索和过滤
- [ ] DNS 缓存清理快捷键
- [ ] hosts 语法高亮

### 优化项

- [ ] 添加单元测试
- [ ] 性能监控
- [ ] 错误上报
- [ ] 使用统计

---

## 📚 相关文档

- [BUILD_REPORT.md](BUILD_REPORT.md) - 项目分析与打包报告
- [HOST_QUICK_START.md](docs/HOST_QUICK_START.md) - Host 管理快速上手
- [HOST_MODULE_SIMPLE_GUIDE.md](docs/HOST_MODULE_SIMPLE_GUIDE.md) - Host 模块详细指南
- [THEME_COLOR_GUIDE.md](docs/THEME_COLOR_GUIDE.md) - 主题颜色使用指南
- [THEME_SIMPLIFICATION.md](docs/THEME_SIMPLIFICATION.md) - 主题系统简化说明
