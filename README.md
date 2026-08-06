<p align="center">
  <h1 align="center">Agent Skill Manager</h1>
  <p align="center">
    <strong>所有 AI Agent 技能管理的可视化界面</strong><br>
    一键启用/禁用技能 · 分类拖拽管理 · 配置方案快速切换 · 项目技能一键部署
  </p>
</p>

---

## 为什么需要这个工具？

Claude Code、Codex、Cursor 等 AI Agent 的 Skills 系统让用户可以通过 `/skill-name` 快速调用预定义的提示词和工作流，极大提升开发效率。但随着安装的技能越来越多，管理变得棘手：

| 痛点 | 原生方式 | Skill Manager |
|------|---------|---------------|
| 启用/禁用技能 | 手动重命名文件夹加 `.disabled` 后缀 | 一键开关 |
| 了解技能内容 | 打开文件阅读 | 弹窗预览，显示描述和 Token 估算 |
| 组织大量技能 | 无分类功能 | 自定义分类 + 拖拽排列 |
| 不同场景切换技能 | 每次手动开关多个技能 | 保存为配置方案，一键切换 |
| 新项目初始化技能 | 手动复制文件夹 | 项目方案一键部署到目标目录 |
| 全局技能管理 | 无此概念 | 标记全局技能，跨项目可用 |

**简单来说：把 `~/.claude/skills/` 等目录下的手工操作，变成了友好的图形界面。而且每个skill都有中文解释**



## 演示

![技能列表](docs/images/屏幕截图%202026-05-19%20191549.png)

这是技能管理器的项目列表，点击导入技能





![导入技能-监视目录](docs/images/屏幕截图%202026-05-19%20192454.png)

![导入技能-扫描结果](docs/images/屏幕截图%202026-05-19%20192728.png)

![导入技能-文件URL](docs/images/屏幕截图%202026-05-19%20192746.png)

可以将任意一个存放skill的目录添加上去，会自动扫描发现技能，然后点击添加即可添加技能，也可以添加不在你本地电脑的skill，上传文件或者链接添加



![全局技能](docs/images/屏幕截图%202026-05-19%20192937.png)



这是全局技能页面，可以选择将哪个技能设置为全局技能





![项目技能方案](docs/images/屏幕截图%202026-05-19%20193056.png)

这是项目技能页面，可以创建不同的技能方案，并且应用于不同的项目，点击创建方案

![创建方案](docs/images/屏幕截图%202026-05-19%20193210.png)

方案创建完之后，点击应用到项目，通过添加项目路径，即可自动应用到对应的项目

![应用方案到项目](docs/images/屏幕截图%202026-05-19%20193326.png)



**注：本技能管理器目前只适用于windows系统**





## 功能特性

### 多 Agent 支持

- 内置 Claude Code、Codex、Cursor 三种 Agent，一键切换
- 支持添加任意自定义技能目录
- 每个 Agent 独立维护分类、方案与监视目录
- 项目方案可选择部署到任意 Agent 的项目目录

### 技能列表

- 扫描并列出 `~/.claude/skills/` 下的所有技能
- 一键启用 / 禁用单个技能，或批量操作
- 显示技能描述、文件大小、Token 估算
- 弹窗查看技能完整内容（SKILL.md / README.md）

### 分类管理

- 自定义分类（创建、重命名、删除）
- 拖拽技能到不同分类分区即可重新归类
- 拖拽分类标签调整显示顺序
- 默认 "其他" 分类不可删除，删除分类时技能自动归入

### 配置方案（Profiles）

- 将当前启用的技能集合保存为命名方案
- 一键应用方案，自动启用/禁用对应技能
- 支持通配符匹配（如 `lark-*`）
- 适用于不同工作场景快速切换（开发、写作、飞书协作等）

### 全局技能

- 标记技能为"全局"，跨所有项目可用
- 查看全局技能的 Token 开销
- 一键添加/移除全局技能

### 项目技能方案（Project Schemes）

- 创建预定义的技能方案
- 一键将方案中的技能复制到目标项目的 `.claude/skills/` 目录
- 记录最近应用的项目路径
- 新项目初始化技能的最佳实践

### 技能导入

- **监视目录**：添加本地目录，自动扫描发现可导入的技能
- **从文件导入**：选择本地 SKILL.md 文件直接导入
- **从 URL 导入**：输入远程 SKILL.md 的 URL，自动下载导入
- 支持批量导入、覆盖已有技能
- 导入进度实时显示

### 国际化

- 完整的中英文界面支持
- 自动检测浏览器语言偏好
- 右上角一键切换

## 技术栈

- **框架**: Next.js 16 (App Router) + React 19 + TypeScript 5
- **UI**: Tailwind CSS 4 + shadcn/ui + Lucide Icons
- **交互**: @dnd-kit（拖拽排序）+ Sonner（Toast 通知）
- **数据**: 直接读写 `~/.claude/` 文件系统，无需额外数据库

## 快速开始

### 前置要求

- Node.js 20.9+（Next.js 16 要求）
- 已安装 [Claude Code](https://docs.anthropic.com/en/docs/claude-code) CLI 并有 `~/.claude/skills/` 目录

### 安装

```bash
git clone https://github.com/keanuccc/skill-manager.git
cd skill-manager
npm install
```

### 快捷启动（Windows）

双击项目根目录下的 `start.bat`，自动启动开发服务器并打开浏览器。

### 手动启动

```bash
npm run dev
```

打开 http://localhost:3005 即可使用。

> **注意**：本项目依赖本地文件系统（读写 `~/.claude/` 目录），不支持部署到远程服务器（如 Vercel）。请始终在本地运行。

## 项目结构

```
src/
├── app/
│   ├── api/                    # 后端 API 路由
│   │   ├── skills/             # 技能增删改查、启用/禁用、导入
│   │   ├── categories/         # 分类管理
│   │   ├── profiles/           # 配置方案管理
│   │   ├── project-skills/     # 项目技能方案
│   │   └── watch-dirs/         # 监视目录管理、扫描、导入
│   ├── layout.tsx
│   └── page.tsx                # 主页面（多 Tab 布局）
├── components/
│   ├── ui/                     # shadcn/ui 基础组件
│   ├── skill-list-tab.tsx      # 技能列表 Tab
│   ├── global-skills-tab.tsx   # 全局技能 Tab
│   ├── project-skills-tab.tsx  # 项目技能 Tab
│   ├── profiles-tab.tsx        # 配置方案 Tab
│   ├── stats-overview.tsx      # 统计概览
│   ├── category-section.tsx    # 分类分区（可折叠）
│   ├── category-manager-dialog.tsx
│   ├── skill-content-dialog.tsx
│   ├── skill-card-draggable.tsx
│   ├── scheme-editor-dialog.tsx
│   ├── apply-scheme-dialog.tsx
│   ├── import-skill-dialog.tsx # 技能导入对话框
│   ├── watch-dir-panel.tsx     # 监视目录面板
│   ├── file-url-import-panel.tsx # 文件/URL 导入面板
│   ├── agent-manager-dialog.tsx # Agent 管理对话框
│   ├── error-boundary.tsx      # 错误边界
│   └── skill-selector.tsx      # 技能选择器
└── lib/
    ├── skill-manager.ts        # 核心业务逻辑
    ├── types.ts                # 类型定义
    ├── i18n.ts                 # 国际化（中/英）
    └── utils.ts
```

## API 概览

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/skills` | 获取所有技能列表 |
| PATCH | `/api/skills` | 启用/禁用技能或设置全局状态 |
| POST | `/api/skills/import` | 从文件内容导入技能 |
| GET | `/api/categories` | 获取分类配置 |
| POST | `/api/categories` | 创建新分类 |
| PATCH | `/api/categories` | 重命名/排序/删除分类 |
| GET | `/api/agents` | 获取所有 Agent 列表 |
| POST | `/api/agents` | 添加自定义 Agent |
| DELETE | `/api/agents` | 删除自定义 Agent |
| PUT | `/api/categories/assign` | 将技能归入分类 |
| GET | `/api/profiles` | 获取所有配置方案 |
| POST | `/api/profiles` | 保存新方案 |
| PUT | `/api/profiles` | 应用方案 |
| DELETE | `/api/profiles` | 删除方案 |
| GET | `/api/project-skills` | 获取所有项目方案 |
| POST | `/api/project-skills` | 创建项目方案 |
| PUT | `/api/project-skills` | 应用方案到项目目录 |
| PATCH | `/api/project-skills` | 更新项目方案 |
| DELETE | `/api/project-skills` | 删除项目方案 |
| GET | `/api/watch-dirs` | 获取监视目录列表 |
| POST | `/api/watch-dirs` | 添加监视目录 |
| DELETE | `/api/watch-dirs` | 删除监视目录 |
| POST | `/api/watch-dirs/scan` | 扫描监视目录发现技能 |
| POST | `/api/watch-dirs/import` | 从监视目录批量导入技能 |

## 数据存储

所有 Agent 的配置数据存储在 `~/.agent-skill-manager/` 目录下，按 Agent 隔离；Claude Code 的旧数据会自动迁移。

```
~/.claude/
├── skills/                     # 技能目录（Claude Code 原生）
│   ├── my-skill/
│   │   └── SKILL.md
│   └── old-skill.disabled/     # .disabled 后缀 = 禁用
├── skill-profiles/             # 配置方案
│   ├── categories.json         # 分类 + 全局技能配置
│   ├── dev.json                # 开发方案
│   └── writing.json            # 写作方案
└── project-skills/             # 项目技能方案
    └── backend-starter.json
```

启用/禁用机制与 Claude Code 完全一致：通过目录名的 `.disabled` 后缀控制，不会破坏原有功能。

## License

MIT
