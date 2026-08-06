export type Lang = "en" | "zh";

export type StringKeys =
  | "title" | "subtitle" | "active" | "tokens" | "profiles"
  | "agents" | "addAgent" | "agentName" | "agentNamePlaceholder"
  | "agentPath" | "agentPathPlaceholder" | "customAgent" | "removeAgent"
  | "agentDisabledNote" | "toastAgentAdded" | "toastAgentRemoved" | "targetAgent"
  | "saveCurrentAsProfile" | "createProfile" | "createProfileDesc"
  | "profileName" | "profileNamePlaceholder" | "create"
  | "activeBadge" | "apply" | "noProfiles" | "skills"
  | "noSkillsInView" | "enableAll" | "disableAll" | "loadingSkills"
  | "manageCategories" | "createCategory" | "createCategoryDesc"
  | "categoryName" | "categoryNamePlaceholder" | "rename"
  | "renameCategory" | "renameCategoryDesc" | "deleteCategory"
  | "deleteCategoryDesc" | "cannotDeleteDefault"
  | "dragToReassign" | "moveToCategory" | "defaultCategory"
  | "dropSkillsHere" | "collapse" | "expand"
  | "globalSkills" | "projectSkills" | "schemes" | "createScheme"
  | "editScheme" | "createSchemeDesc" | "editSchemeDesc"
  | "schemeName" | "schemeNamePlaceholder" | "schemeDescription"
  | "schemeDescriptionPlaceholder" | "applyToProject" | "applyScheme"
  | "applySchemeDesc" | "targetProjectPath" | "targetPathPlaceholder"
  | "noSchemes" | "selectSkills" | "applyResultTitle"
  | "skillsCopied" | "skillsSkipped"
  | "skillList" | "addToGlobal" | "removeFromGlobal"
  | "noGlobalSkills" | "globalSkillCount" | "globalSkillsActive" | "availableSkills"
  | "clearSelection" | "batchInstall" | "sourceFetchError" | "refreshing" | "refreshData"
  | "importSkill" | "watchDirectories" | "fromFileOrUrl" | "addWatchDir" | "watchDirPath"
  | "watchDirPathPlaceholder" | "watchDirLabel" | "watchDirLabelPlaceholder" | "noWatchDirs"
  | "discoveredSkills" | "noDiscoveredSkills" | "alreadyInstalled" | "import"
  | "overwrite" | "overwriteExisting" | "importFromUrl" | "importFromFile"
  | "urlPlaceholder" | "skillName" | "skillNamePlaceholder" | "selectFile"
  | "scanning" | "scan" | "removeWatchDir" | "importAll" | "lastScanned" | "never" | "importing"
  | "loadFailed" | "toggleTheme" | "confirmDelete" | "cancel"
  | "deleteSkill" | "errorBoundary" | "reloadPage" | "searchSkills";

type FnKeys =
  | "willSaveSkills" | "skill" | "all" | "enabled" | "disabled"
  | "toastEnabled" | "toastDisabled" | "toastApplied"
  | "toastDeleted" | "toastCreated" | "toastMoved"
  | "toastCategoryCreated" | "toastCategoryRenamed" | "toastCategoryDeleted"
  | "toastSchemeCreated" | "toastSchemeUpdated" | "toastSchemeDeleted"
  | "toastSchemeApplied" | "toastSchemeApplyFailed"
  | "toastMarkedGlobal" | "toastUnmarkedGlobal"
  | "totalSkillsAcross" | "installedCount" | "updatedMinutesAgo"
  | "toastWatchDirAdded" | "toastWatchDirRemoved" | "toastSkillImported"
  | "toastSkillOverwritten" | "toastSkillImportFailed" | "toastSkillAlreadyExists"
  | "discoveredCount" | "importProgress"
  | "confirmDeleteDesc";

const strings: Record<Lang, Record<StringKeys, string>> = {
  en: {
    title: "Agent Skill Manager",
    subtitle: "Manage skills for every AI agent",
    active: "active",
    tokens: "tokens",
    profiles: "Profiles",
    agents: "Agents",
    addAgent: "Add Agent",
    agentName: "Agent Name",
    agentNamePlaceholder: "e.g. My Skills",
    agentPath: "Skills Directory",
    agentPathPlaceholder: "C:\\path\\to\\skills",
    customAgent: "Custom",
    removeAgent: "Remove Agent",
    agentDisabledNote: "This agent does not support native toggling. Disabled state is managed by Agent Skill Manager only.",
    toastAgentAdded: "Agent added",
    toastAgentRemoved: "Agent removed",
    targetAgent: "Target Agent",
    saveCurrentAsProfile: "Save Current as Profile",
    createProfile: "Create Profile",
    createProfileDesc: "Save current enabled skills as a new profile. You can switch back anytime.",
    profileName: "Profile Name",
    profileNamePlaceholder: "e.g. dev, writing, lark",
    create: "Create",
    activeBadge: "Active",
    apply: "Apply",
    noProfiles: "No profiles yet. Enable some skills and save them as a profile.",
    skills: "Skills",
    noSkillsInView: "No skills in this view",
    enableAll: "Enable All",
    disableAll: "Disable All",
    loadingSkills: "Loading skills...",
    manageCategories: "Manage Categories",
    createCategory: "Create Category",
    createCategoryDesc: "Add a new category to organize your skills.",
    categoryName: "Category Name",
    categoryNamePlaceholder: "e.g. Testing, DevOps",
    rename: "Rename",
    renameCategory: "Rename Category",
    renameCategoryDesc: "Change the display name of this category.",
    deleteCategory: "Delete Category",
    deleteCategoryDesc: "Skills in this category will move to Other.",
    cannotDeleteDefault: "Cannot delete the default category",
    dragToReassign: "Drag skills between sections to reassign",
    moveToCategory: "Move to",
    defaultCategory: "Other",
    dropSkillsHere: "Drop skills here",
    collapse: "Collapse",
    expand: "Expand",
    globalSkills: "Global Skills",
    projectSkills: "Project Skills",
    schemes: "Schemes",
    createScheme: "Create Scheme",
    editScheme: "Edit Scheme",
    createSchemeDesc: "Select global skills to create a project skill scheme.",
    editSchemeDesc: "Modify the skills included in this scheme.",
    schemeName: "Scheme Name",
    schemeNamePlaceholder: "e.g. backend-project, frontend-starter",
    schemeDescription: "Description",
    schemeDescriptionPlaceholder: "Optional description of this scheme",
    applyToProject: "Apply to Project",
    applyScheme: "Apply Scheme",
    applySchemeDesc: "Copy skills from this scheme to a target project directory.",
    targetProjectPath: "Target Project Path",
    targetPathPlaceholder: "e.g. /home/user/my-project",
    noSchemes: "No schemes yet. Create a scheme to quickly set up project skills.",
    selectSkills: "Select Skills",
    applyResultTitle: "Apply Result",
    skillsCopied: "skills copied",
    skillsSkipped: "skills skipped (not found)",
    skillList: "Skill List",
    addToGlobal: "Add to Global",
    removeFromGlobal: "Remove from Global",
    noGlobalSkills: "No global skills yet. Add skills from the skill list.",
    globalSkillCount: "global skills",
    globalSkillsActive: "Active Global Skills",
    availableSkills: "Available Skills",
    clearSelection: "Clear",
    batchInstall: "Install",
    sourceFetchError: "Source fetch error",
    refreshing: "Refreshing...",
    refreshData: "Refresh",
    importSkill: "Import Skill",
    watchDirectories: "Watch Directories",
    fromFileOrUrl: "From File / URL",
    addWatchDir: "Add Directory",
    watchDirPath: "Directory Path",
    watchDirPathPlaceholder: "e.g. /path/to/project/.claude/skills",
    watchDirLabel: "Label",
    watchDirLabelPlaceholder: "e.g. My Project",
    noWatchDirs: "No watch directories. Add a directory to discover importable skills.",
    discoveredSkills: "Discovered Skills",
    noDiscoveredSkills: "No skills found. Scan a directory to discover skills.",
    alreadyInstalled: "Installed",
    import: "Import",
    overwrite: "Overwrite",
    overwriteExisting: "Overwrite existing",
    importFromUrl: "Import from URL",
    importFromFile: "Import from File",
    urlPlaceholder: "https://raw.githubusercontent.com/.../SKILL.md",
    skillName: "Skill Name",
    skillNamePlaceholder: "e.g. my-custom-skill",
    selectFile: "Select File",
    scanning: "Scanning...",
    scan: "Scan",
    removeWatchDir: "Remove",
    importAll: "Import All",
    lastScanned: "Last scanned",
    never: "Never",
    importing: "Importing...",
    loadFailed: "Failed to load data",
    toggleTheme: "Toggle theme",
    confirmDelete: "Confirm Delete",
    cancel: "Cancel",
    deleteSkill: "Delete Skill",
    errorBoundary: "Something went wrong",
    reloadPage: "Reload page",
    searchSkills: "Search skills...",
  },
  zh: {
    title: "Claude 技能管理器",
    subtitle: "管理所有 AI Agent 的技能与配置方案",
    active: "已启用",
    tokens: "tokens",
    profiles: "配置方案",
    agents: "Agent",
    addAgent: "添加 Agent",
    agentName: "Agent 名称",
    agentNamePlaceholder: "例如：我的技能库",
    agentPath: "技能目录",
    agentPathPlaceholder: "C:\\path\\to\\skills",
    customAgent: "自定义",
    removeAgent: "移除 Agent",
    agentDisabledNote: "该 Agent 不支持原生启禁用，禁用状态仅由 Agent Skill Manager 管理。",
    toastAgentAdded: "Agent 已添加",
    toastAgentRemoved: "Agent 已移除",
    targetAgent: "目标 Agent",
    saveCurrentAsProfile: "保存当前为方案",
    createProfile: "创建方案",
    createProfileDesc: "将当前启用的技能保存为新方案，随时可以切换回来。",
    profileName: "方案名称",
    profileNamePlaceholder: "例如: dev, writing, lark",
    create: "创建",
    activeBadge: "当前",
    apply: "应用",
    noProfiles: "暂无方案。启用一些技能后保存为方案。",
    skills: "技能",
    noSkillsInView: "此视图下没有技能",
    enableAll: "全部启用",
    disableAll: "全部禁用",
    loadingSkills: "加载技能中...",
    manageCategories: "管理分类",
    createCategory: "创建分类",
    createCategoryDesc: "添加新分类来组织你的技能。",
    categoryName: "分类名称",
    categoryNamePlaceholder: "例如: 测试, 运维",
    rename: "重命名",
    renameCategory: "重命名分类",
    renameCategoryDesc: "更改此分类的显示名称。",
    deleteCategory: "删除分类",
    deleteCategoryDesc: "此分类中的技能将移至其他。",
    cannotDeleteDefault: "无法删除默认分类",
    dragToReassign: "在分区之间拖拽技能以重新分配分类",
    moveToCategory: "移至",
    defaultCategory: "其他",
    dropSkillsHere: "拖拽技能到此处",
    collapse: "收起",
    expand: "展开",
    globalSkills: "全局技能",
    projectSkills: "项目技能",
    schemes: "方案",
    createScheme: "创建方案",
    editScheme: "编辑方案",
    createSchemeDesc: "选择全局技能来创建项目技能方案。",
    editSchemeDesc: "修改此方案中包含的技能。",
    schemeName: "方案名称",
    schemeNamePlaceholder: "例如: 后端项目, 前端起步",
    schemeDescription: "描述",
    schemeDescriptionPlaceholder: "方案的可选描述",
    applyToProject: "应用到项目",
    applyScheme: "应用方案",
    applySchemeDesc: "将此方案中的技能复制到目标项目目录。",
    targetProjectPath: "目标项目路径",
    targetPathPlaceholder: "例如: D:\\projects\\my-project",
    noSchemes: "暂无方案。创建方案来快速配置项目技能。",
    selectSkills: "选择技能",
    applyResultTitle: "应用结果",
    skillsCopied: "个技能已复制",
    skillsSkipped: "个技能已跳过（未找到）",
    skillList: "技能列表",
    addToGlobal: "加入全局",
    removeFromGlobal: "移出全局",
    noGlobalSkills: "暂无全局技能。从技能列表中添加。",
    globalSkillCount: "个全局技能",
    globalSkillsActive: "已添加的全局技能",
    availableSkills: "可添加的技能",
    clearSelection: "清空",
    batchInstall: "安装",
    sourceFetchError: "源获取失败",
    refreshing: "刷新中...",
    refreshData: "刷新",
    importSkill: "导入技能",
    watchDirectories: "监视目录",
    fromFileOrUrl: "从文件或URL",
    addWatchDir: "添加目录",
    watchDirPath: "目录路径",
    watchDirPathPlaceholder: "例如: D:\\projects\\my-project\\.claude\\skills",
    watchDirLabel: "标签",
    watchDirLabelPlaceholder: "例如: 我的项目",
    noWatchDirs: "暂无监视目录。添加目录来发现可导入的技能。",
    discoveredSkills: "发现的技能",
    noDiscoveredSkills: "未发现技能。扫描目录以发现技能。",
    alreadyInstalled: "已安装",
    import: "导入",
    overwrite: "覆盖",
    overwriteExisting: "覆盖已有",
    importFromUrl: "从URL导入",
    importFromFile: "从文件导入",
    urlPlaceholder: "https://raw.githubusercontent.com/.../SKILL.md",
    skillName: "技能名称",
    skillNamePlaceholder: "例如: my-custom-skill",
    selectFile: "选择文件",
    scanning: "扫描中...",
    scan: "扫描",
    removeWatchDir: "移除",
    importAll: "全部导入",
    lastScanned: "上次扫描",
    never: "从未",
    importing: "导入中...",
    loadFailed: "数据加载失败",
    toggleTheme: "切换主题",
    confirmDelete: "确认删除",
    cancel: "取消",
    deleteSkill: "删除技能",
    errorBoundary: "出了点问题",
    reloadPage: "重新加载",
    searchSkills: "搜索技能...",
  },
};

const fns: Record<Lang, Record<FnKeys, (...args: unknown[]) => string>> = {
  en: {
    willSaveSkills: (count) => `Will save ${count} currently enabled skills`,
    skill: (count) => `${count} skill${Number(count) !== 1 ? "s" : ""}`,
    all: (count) => `All (${count})`,
    enabled: (count) => `Enabled (${count})`,
    disabled: (count) => `Disabled (${count})`,
    toastEnabled: (name) => `Enabled ${name}`,
    toastDisabled: (name) => `Disabled ${name}`,
    toastApplied: (name, e, d) =>
      `Applied "${name}": ${e} enabled, ${d} disabled`,
    toastDeleted: (name) => `Deleted profile "${name}"`,
    toastCreated: (name, count) =>
      `Created profile "${name}" with ${count} skills`,
    toastMoved: (skill, category) => `Moved "${skill}" to "${category}"`,
    toastCategoryCreated: (name) => `Created category "${name}"`,
    toastCategoryRenamed: (name) => `Renamed category to "${name}"`,
    toastCategoryDeleted: (name) => `Deleted category "${name}"`,
    toastSchemeCreated: (name, count) =>
      `Created scheme "${name}" with ${count} skills`,
    toastSchemeUpdated: (name) => `Updated scheme "${name}"`,
    toastSchemeDeleted: (name) => `Deleted scheme "${name}"`,
    toastSchemeApplied: (name, count, path) =>
      `Applied "${name}": ${count} skills copied to ${path}`,
    toastSchemeApplyFailed: (name, error) =>
      `Failed to apply "${name}": ${error}`,
    toastMarkedGlobal: (name) => `Added "${name}" to global skills`,
    toastUnmarkedGlobal: (name) => `Removed "${name}" from global skills`,
    totalSkillsAcross: (total, sources) => `${total} skills across ${sources} source(s)`,
    installedCount: (count) => `${count} installed`,
    updatedMinutesAgo: (min) => `Updated ${min} min ago`,
    toastWatchDirAdded: (label) => `Added watch directory "${label}"`,
    toastWatchDirRemoved: (label) => `Removed watch directory "${label}"`,
    toastSkillImported: (name) => `Imported skill "${name}"`,
    toastSkillOverwritten: (name) => `Overwrote skill "${name}"`,
    toastSkillImportFailed: (name, error) => `Failed to import "${name}": ${error}`,
    toastSkillAlreadyExists: (name) => `Skill "${name}" already exists`,
    discoveredCount: (count) => `${count} skill(s) found`,
    importProgress: (done, total) => `Imported ${done}/${total}`,
    confirmDeleteDesc: (name) => `Are you sure you want to delete "${name}"? This cannot be undone.`,
  },
  zh: {
    willSaveSkills: (count) => `将保存 ${count} 个当前启用的技能`,
    skill: (count) => `${count} 个技能`,
    all: (count) => `全部 (${count})`,
    enabled: (count) => `已启用 (${count})`,
    disabled: (count) => `已禁用 (${count})`,
    toastEnabled: (name) => `已启用 ${name}`,
    toastDisabled: (name) => `已禁用 ${name}`,
    toastApplied: (name, e, d) =>
      `已应用"${name}"：${e} 个启用，${d} 个禁用`,
    toastDeleted: (name) => `已删除方案"${name}"`,
    toastCreated: (name, count) =>
      `已创建方案"${name}"，包含 ${count} 个技能`,
    toastMoved: (skill, category) => `已将"${skill}"移至"${category}"`,
    toastCategoryCreated: (name) => `已创建分类"${name}"`,
    toastCategoryRenamed: (name) => `已将分类重命名为"${name}"`,
    toastCategoryDeleted: (name) => `已删除分类"${name}"`,
    toastSchemeCreated: (name, count) =>
      `已创建方案"${name}"，包含 ${count} 个技能`,
    toastSchemeUpdated: (name) => `已更新方案"${name}"`,
    toastSchemeDeleted: (name) => `已删除方案"${name}"`,
    toastSchemeApplied: (name, count, path) =>
      `已应用"${name}"：${count} 个技能已复制到 ${path}`,
    toastSchemeApplyFailed: (name, error) =>
      `应用"${name}"失败：${error}`,
    toastMarkedGlobal: (name) => `已将"${name}"加入全局技能`,
    toastUnmarkedGlobal: (name) => `已将"${name}"移出全局技能`,
    totalSkillsAcross: (total, sources) => `${sources} 个来源共 ${total} 个技能`,
    installedCount: (count) => `${count} 个已安装`,
    updatedMinutesAgo: (min) => `${min} 分钟前更新`,
    toastWatchDirAdded: (label) => `已添加监视目录"${label}"`,
    toastWatchDirRemoved: (label) => `已移除监视目录"${label}"`,
    toastSkillImported: (name) => `已导入技能"${name}"`,
    toastSkillOverwritten: (name) => `已覆盖技能"${name}"`,
    toastSkillImportFailed: (name, error) => `导入"${name}"失败：${error}`,
    toastSkillAlreadyExists: (name) => `技能"${name}"已存在`,
    discoveredCount: (count) => `发现 ${count} 个技能`,
    importProgress: (done, total) => `已导入 ${done}/${total}`,
    confirmDeleteDesc: (name) => `确定要删除"${name}"吗？此操作不可撤销。`,
  },
};

export function t(lang: Lang, key: StringKeys): string {
  return strings[lang][key];
}

export function tf(lang: Lang, key: FnKeys, ...args: unknown[]): string {
  return fns[lang][key](...args);
}

const skillDescZh: Record<string, string> = {
  "database-migration": "数据库迁移：跨 ORM 和平台执行迁移，支持零停机策略、数据转换和回滚",
  "flow-builder": "流程构建器：带门控检查的实现工作流，用于编码、构建功能、执行迭代",
  "frontend-design": "前端设计：创建高质量、生产级的前端界面和组件",
  "github": "GitHub 操作：通过 gh CLI 管理 Issues、PR、CI 运行、代码审查和 API 查询",
  "nextjs-app-router-patterns": "Next.js App Router 模式：Server Components、流式渲染、并行路由和高级数据获取",
  "nodejs-backend-patterns": "Node.js 后端模式：使用 Express/Fastify 构建生产级后端服务，中间件模式和错误处理",
  "vercel-react-best-practices": "React 和 Next.js 性能优化最佳实践，来自 Vercel 工程团队",
  "test-driven-development": "测试驱动开发：实现功能或修复 Bug 前，先编写测试用例",
  "claude-api": "Claude API：构建、调试和优化 Claude API / Anthropic SDK 应用",
  "self-improving-agent": "自我改进代理：捕获学习、错误和修正，实现持续改进",
  "twitter": "X (Twitter) 监控：追踪趋势、搜索推文、获取用户信息和分析热门话题",
  "youtube": "YouTube 搜索：搜索视频、获取频道信息、抓取视频详情和字幕",
  "lark-approval": "飞书审批 API：审批实例、审批任务管理",
  "lark-attendance": "飞书考勤打卡：查询自己的考勤打卡记录",
  "lark-base": "飞书多维表格：建表、字段管理、记录读写、视图配置、角色/表单/仪表盘管理",
  "lark-calendar": "飞书日历：查看/搜索日程、创建/更新日程、管理参会人、查询忙闲和预定会议室",
  "lark-contact": "飞书通讯录：查询组织架构、人员信息、搜索员工",
  "lark-doc": "飞书云文档：创建和编辑飞书文档，上传下载图片和文件，搜索云空间文档",
  "lark-drive": "飞书云空间：管理文件和文件夹，上传下载、权限管理、评论管理",
  "lark-event": "飞书事件订阅：通过 WebSocket 实时监听飞书事件",
  "lark-im": "飞书即时通讯：收发消息和管理群聊，搜索聊天记录，上传下载图片和文件",
  "lark-mail": "飞书邮箱：草稿、撰写、发送、回复、转发、阅读和搜索邮件",
  "lark-minutes": "飞书妙记：查询妙记列表、获取妙记信息、下载音视频、获取 AI 产物",
  "lark-openapi-explorer": "飞书 OpenAPI 探索：从官方文档中挖掘原生 OpenAPI 接口",
  "lark-shared": "飞书 CLI 共享基础：应用配置初始化、认证登录、身份切换、权限管理",
  "lark-sheets": "飞书电子表格：创建表格、读写单元格、追加数据、查找内容、导出文件",
  "lark-skill-maker": "飞书技能制作器：创建 lark-cli 的自定义 Skill",
  "lark-slides": "飞书幻灯片：以 XML 格式读取和管理 PPT 页面",
  "lark-task": "飞书任务：创建待办任务、查看和更新任务状态、拆分子任务、分配协作成员",
  "lark-vc": "飞书视频会议：查询会议记录、获取会议纪要产物（总结、待办、逐字稿）",
  "lark-whiteboard-cli": "飞书画板 CLI：使用 whiteboard-cli 绘制架构图、流程图、思维导图",
  "lark-whiteboard": "飞书画板：查询和编辑画板，导出图片，用 PlantUML/Mermaid 更新内容",
  "lark-wiki": "飞书知识库：管理知识空间、空间成员和文档节点",
  "lark-workflow-meeting-summary": "会议纪要整理工作流：汇总指定时间范围内的会议纪要并生成结构化报告",
  "lark-workflow-standup-report": "日程待办摘要：编排日历和任务，生成指定日期的日程与未完成任务摘要",
};

export function getSkillDescription(lang: Lang, skillName: string, originalDesc: string): string {
  if (lang === "zh" && skillDescZh[skillName]) return skillDescZh[skillName];
  return originalDesc;
}
