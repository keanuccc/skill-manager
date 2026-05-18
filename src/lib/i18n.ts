export type Lang = "en" | "zh";

type StringKeys =
  | "title" | "subtitle" | "active" | "tokens" | "profiles"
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
  | "clearSelection" | "batchInstall" | "sourceFetchError" | "refreshing" | "refreshData";

type FnKeys =
  | "willSaveSkills" | "skill" | "all" | "enabled" | "disabled"
  | "toastEnabled" | "toastDisabled" | "toastApplied"
  | "toastDeleted" | "toastCreated" | "toastMoved"
  | "toastCategoryCreated" | "toastCategoryRenamed" | "toastCategoryDeleted"
  | "toastSchemeCreated" | "toastSchemeUpdated" | "toastSchemeDeleted"
  | "toastSchemeApplied" | "toastSchemeApplyFailed"
  | "toastMarkedGlobal" | "toastUnmarkedGlobal"
  | "totalSkillsAcross" | "installedCount" | "updatedMinutesAgo";

const strings: Record<Lang, Record<StringKeys, string>> = {
  en: {
    title: "Claude Skill Manager",
    subtitle: "Manage your Claude Code skills and profiles",
    active: "active",
    tokens: "tokens",
    profiles: "Profiles",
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
  },
  zh: {
    title: "Claude 技能管理器",
    subtitle: "管理 Claude Code 的技能和配置方案",
    active: "已启用",
    tokens: "tokens",
    profiles: "配置方案",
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
  },
};

export function t(lang: Lang, key: StringKeys): string {
  return strings[lang][key];
}

export function tf(lang: Lang, key: FnKeys, ...args: unknown[]): string {
  return fns[lang][key](...args);
}
