import fs from "fs";
import path from "path";
import os from "os";
import matter from "gray-matter";

const META_ROOT = path.join(os.homedir(), ".agent-skill-manager", "agents");
const AGENTS_FILE = path.join(os.homedir(), ".agent-skill-manager", "agents.json");

export interface SkillInfo {
  name: string;
  description: string;
  sizeBytes: number;
  estimatedTokens: number;
  enabled: boolean;
  categoryId: string;
  isGlobal: boolean;
}

export interface Profile {
  name: string;
  skills: string[];
}

export interface CategoryItem {
  id: string;
  name: string;
  order: number;
}

export interface CategoriesConfig {
  categories: CategoryItem[];
  assignments: Record<string, string>;
  globalSkills: string[];
  disabledSkills?: string[];
}

export interface ProjectSkillScheme {
  name: string;
  description: string;
  skills: string[];
  targetPath?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WatchDir {
  path: string;
  label: string;
  lastScanned: string;
}

export interface DiscoveredSkill {
  name: string;
  description: string;
  sourceDir: string;
  watchDirPath: string;
  alreadyInstalled: boolean;
  sizeBytes: number;
  estimatedTokens: number;
}

export interface ImportResult {
  skillName: string;
  success: boolean;
  overwritten: boolean;
  error?: string;
}

export interface AgentConfig {
  id: string;
  name: string;
  skillsDir: string;
  supportsDisabled: boolean;
  isCustom: boolean;
}

// 项目方案部署时支持的目标 Agent 目录名
const TARGET_DIR_NAMES: Record<string, string> = {
  claude: ".claude",
  codex: ".codex",
  cursor: ".cursor",
};

// --- Agents ---

export function getAgents(): AgentConfig[] {
  return [...getBuiltinAgents(), ...readCustomAgents()];
}

function getBuiltinAgents(): AgentConfig[] {
  const home = os.homedir();
  return [
    { id: "claude", name: "Claude Code", skillsDir: path.join(home, ".claude", "skills"), supportsDisabled: true, isCustom: false },
    { id: "codex", name: "Codex", skillsDir: path.join(home, ".codex", "skills"), supportsDisabled: false, isCustom: false },
    { id: "cursor", name: "Cursor", skillsDir: path.join(home, ".cursor", "skills"), supportsDisabled: false, isCustom: false },
  ];
}

function readCustomAgents(): AgentConfig[] {
  try {
    if (!fs.existsSync(AGENTS_FILE)) return [];
    const data = JSON.parse(fs.readFileSync(AGENTS_FILE, "utf-8"));
    return Array.isArray(data.agents) ? data.agents : [];
  } catch {
    return [];
  }
}

function writeCustomAgents(agents: AgentConfig[]) {
  fs.mkdirSync(path.dirname(AGENTS_FILE), { recursive: true });
  fs.writeFileSync(AGENTS_FILE, JSON.stringify({ agents }, null, 2), "utf-8");
}

export function getAgent(agentId: string): AgentConfig {
  const agent = getAgents().find((a) => a.id === agentId);
  if (!agent) throw new Error(`Unknown agent: ${agentId}`);
  return agent;
}

export function addAgent(name: string, skillsDir: string): AgentConfig {
  const resolved = path.resolve(skillsDir);
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isDirectory()) {
    throw new Error(`Directory does not exist: ${resolved}`);
  }
  if (getAgents().some((a) => path.resolve(a.skillsDir) === resolved)) {
    throw new Error("Directory already added");
  }
  const id = "custom-" + Date.now().toString(36);
  const agent: AgentConfig = {
    id,
    name: name || path.basename(resolved),
    skillsDir: resolved,
    supportsDisabled: false,
    isCustom: true,
  };
  const custom = readCustomAgents();
  custom.push(agent);
  writeCustomAgents(custom);
  return agent;
}

export function removeAgent(agentId: string): boolean {
  const custom = readCustomAgents();
  const filtered = custom.filter((a) => a.id !== agentId);
  if (filtered.length === custom.length) return false;
  writeCustomAgents(filtered);
  // 清理该 Agent 的元数据目录（分类/方案/监视目录等）
  const metaDir = path.join(META_ROOT, agentId);
  if (fs.existsSync(metaDir)) {
    fs.rmSync(metaDir, { recursive: true, force: true });
  }
  return true;
}

// --- Agent metadata directories ---

function ensureAgentMetaDir(agentId: string): string {
  getAgent(agentId);
  const metaDir = path.join(META_ROOT, agentId);
  fs.mkdirSync(metaDir, { recursive: true });
  return metaDir;
}

function migrateClaudeLegacyData() {
  const newDir = path.join(META_ROOT, "claude");
  if (fs.existsSync(newDir)) return;

  const legacyProfiles = path.join(os.homedir(), ".claude", "skill-profiles");
  const legacyProjects = path.join(os.homedir(), ".claude", "project-skills");
  if (!fs.existsSync(legacyProfiles) && !fs.existsSync(legacyProjects)) return;

  fs.mkdirSync(newDir, { recursive: true });
  if (fs.existsSync(legacyProfiles)) {
    for (const entry of fs.readdirSync(legacyProfiles)) {
      const src = path.join(legacyProfiles, entry);
      if (fs.statSync(src).isFile()) {
        fs.copyFileSync(src, path.join(newDir, entry));
      }
    }
  }
  if (fs.existsSync(legacyProjects)) {
    const dest = path.join(newDir, "project-skills");
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(legacyProjects)) {
      const src = path.join(legacyProjects, entry);
      if (fs.statSync(src).isFile()) {
        fs.copyFileSync(src, path.join(dest, entry));
      }
    }
  }
}

function profilesDir(agentId: string): string {
  migrateClaudeLegacyData();
  return ensureAgentMetaDir(agentId);
}

function projectSkillsDir(agentId: string): string {
  migrateClaudeLegacyData();
  const dir = path.join(ensureAgentMetaDir(agentId), "project-skills");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function categoriesFile(agentId: string): string {
  return path.join(profilesDir(agentId), "categories.json");
}

function watchDirsFile(agentId: string): string {
  return path.join(profilesDir(agentId), "watch-dirs.json");
}

// Legacy categorization — only used for initial migration
function legacyCategorize(name: string): string {
  if (name.startsWith("lark-")) return "lark";
  if (["nextjs-app-router-patterns", "nodejs-backend-patterns", "vercel-react-best-practices", "test-driven-development", "database-migration", "flow-builder", "frontend-design", "github", "claude-api"].includes(name)) return "dev";
  if (["youtube", "twitter"].includes(name)) return "content";
  return "other";
}

function slugify(name: string): string {
  return name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9一-鿿-]/g, "");
}

function extractDescription(content: string): string {
  try {
    const { data } = matter(content);
    return data.description || data.name || "";
  } catch {
    // gray-matter failed, try plain frontmatter regex
    const match = content.match(/^description:\s*["']?(.+?)["']?\s*$/m);
    return match ? match[1] : "";
  }
}

function parseSkillDir(dirName: string, dirPath: string, enabled: boolean, categoryId: string, isGlobal: boolean): SkillInfo | null {
  const skillFile = path.join(dirPath, "SKILL.md");
  const readmeFile = path.join(dirPath, "README.md");
  const fileToRead = fs.existsSync(skillFile) ? skillFile : fs.existsSync(readmeFile) ? readmeFile : null;
  if (!fileToRead) return null;

  const content = fs.readFileSync(fileToRead, "utf-8");
  const description = extractDescription(content);
  const stats = fs.statSync(fileToRead);
  const name = dirName.replace(/\.disabled$/, "");

  return {
    name,
    description,
    sizeBytes: stats.size,
    estimatedTokens: Math.ceil(stats.size / 4),
    enabled,
    categoryId,
    isGlobal,
  };
}

// --- Categories ---

const categoriesCache = new Map<string, CategoriesConfig>();

export function getCategories(agentId: string): CategoriesConfig {
  if (categoriesCache.has(agentId)) return categoriesCache.get(agentId)!;

  const file = categoriesFile(agentId);
  if (fs.existsSync(file)) {
    const config = JSON.parse(fs.readFileSync(file, "utf-8"));
    if (!config.globalSkills) config.globalSkills = [];
    if (!config.disabledSkills) config.disabledSkills = [];
    categoriesCache.set(agentId, config);
    return config;
  }

  // First-time migration from legacy categorize()
  const agent = getAgent(agentId);
  const entries = fs.existsSync(agent.skillsDir) ? fs.readdirSync(agent.skillsDir) : [];
  const assignments: Record<string, string> = {};
  for (const e of entries) {
    const full = path.join(agent.skillsDir, e);
    if (!fs.statSync(full).isDirectory()) continue;
    const name = e.replace(/\.disabled$/, "");
    const skillFile = path.join(full, "SKILL.md");
    const readmeFile = path.join(full, "README.md");
    if (fs.existsSync(skillFile) || fs.existsSync(readmeFile)) {
      assignments[name] = legacyCategorize(name);
    }
  }

  const config: CategoriesConfig = {
    categories: [
      { id: "lark", name: "Lark/飞书", order: 0 },
      { id: "dev", name: "开发", order: 1 },
      { id: "content", name: "内容/社交", order: 2 },
      { id: "other", name: "其他", order: 3 },
    ],
    assignments,
    globalSkills: [],
    disabledSkills: [],
  };
  saveCategories(agentId, config);
  return config;
}

export function saveCategories(agentId: string, config: CategoriesConfig): void {
  const file = categoriesFile(agentId);
  fs.writeFileSync(file, JSON.stringify(config, null, 2), "utf-8");
  categoriesCache.set(agentId, config);
}

export function createCategory(agentId: string, name: string): CategoryItem {
  const config = getCategories(agentId);
  const id = slugify(name) || "cat";
  let finalId = id;
  let suffix = 1;
  while (config.categories.some((c) => c.id === finalId)) {
    finalId = `${id}-${suffix++}`;
  }
  const maxOrder = config.categories.reduce((max, c) => Math.max(max, c.order), -1);
  const item: CategoryItem = { id: finalId, name, order: maxOrder + 1 };
  config.categories.push(item);
  saveCategories(agentId, config);
  return item;
}

export function renameCategory(agentId: string, id: string, newName: string): void {
  if (id === "other") return;
  const config = getCategories(agentId);
  const cat = config.categories.find((c) => c.id === id);
  if (!cat) return;
  cat.name = newName;
  saveCategories(agentId, config);
}

export function deleteCategory(agentId: string, id: string): void {
  if (id === "other") return;
  const config = getCategories(agentId);
  config.categories = config.categories.filter((c) => c.id !== id);
  // Reassign skills to "other"
  for (const key of Object.keys(config.assignments)) {
    if (config.assignments[key] === id) {
      config.assignments[key] = "other";
    }
  }
  saveCategories(agentId, config);
}

export function assignSkillToCategory(agentId: string, skillName: string, categoryId: string): void {
  skillName = sanitizeFileName(skillName);
  const config = getCategories(agentId);
  if (!config.categories.some((c) => c.id === categoryId)) return;
  config.assignments[skillName] = categoryId;
  saveCategories(agentId, config);
}

export function markSkillGlobal(agentId: string, skillName: string): void {
  skillName = sanitizeFileName(skillName);
  const config = getCategories(agentId);
  if (!config.globalSkills.includes(skillName)) {
    config.globalSkills.push(skillName);
    saveCategories(agentId, config);
  }
}

export function unmarkSkillGlobal(agentId: string, skillName: string): void {
  skillName = sanitizeFileName(skillName);
  const config = getCategories(agentId);
  config.globalSkills = config.globalSkills.filter((s) => s !== skillName);
  saveCategories(agentId, config);
}

export function reorderCategories(agentId: string, orderedIds: string[]): void {
  const config = getCategories(agentId);
  const catMap = new Map(config.categories.map((c) => [c.id, c]));
  for (let idx = 0; idx < orderedIds.length; idx++) {
    const cat = catMap.get(orderedIds[idx]);
    if (cat) cat.order = idx;
  }
  config.categories.sort((a, b) => a.order - b.order);
  saveCategories(agentId, config);
}

// --- Watch Dirs ---

export function getWatchDirs(agentId: string): WatchDir[] {
  const file = watchDirsFile(agentId);
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify({ dirs: [] }, null, 2), "utf-8");
    return [];
  }
  const data = JSON.parse(fs.readFileSync(file, "utf-8"));
  return data.dirs || [];
}

export function addWatchDir(agentId: string, dirPath: string, label: string): WatchDir {
  const resolved = path.resolve(dirPath);
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isDirectory()) {
    throw new Error(`Directory does not exist: ${resolved}`);
  }
  const dirs = getWatchDirs(agentId);
  if (dirs.some((d) => d.path === resolved)) {
    throw new Error("Directory already added");
  }
  const entry: WatchDir = { path: resolved, label: label || path.basename(resolved), lastScanned: "" };
  dirs.push(entry);
  fs.writeFileSync(watchDirsFile(agentId), JSON.stringify({ dirs }, null, 2), "utf-8");
  return entry;
}

export function removeWatchDir(agentId: string, dirPath: string): boolean {
  const dirs = getWatchDirs(agentId);
  const filtered = dirs.filter((d) => d.path !== dirPath);
  if (filtered.length === dirs.length) return false;
  fs.writeFileSync(watchDirsFile(agentId), JSON.stringify({ dirs: filtered }, null, 2), "utf-8");
  return true;
}

export function scanWatchDir(agentId: string, dirPath: string): DiscoveredSkill[] {
  if (!fs.existsSync(dirPath) || !fs.statSync(dirPath).isDirectory()) {
    throw new Error(`Directory does not exist: ${dirPath}`);
  }
  const installedNames = new Set(scanSkills(agentId).map((s) => s.name));
  const entries = fs.readdirSync(dirPath);
  const skills: DiscoveredSkill[] = [];

  for (const entryName of entries) {
    const fullPath = path.join(dirPath, entryName);
    if (!fs.statSync(fullPath).isDirectory()) continue;

    const skillFile = path.join(fullPath, "SKILL.md");
    const readmeFile = path.join(fullPath, "README.md");
    const fileToRead = fs.existsSync(skillFile) ? skillFile : fs.existsSync(readmeFile) ? readmeFile : null;
    if (!fileToRead) continue;

    const content = fs.readFileSync(fileToRead, "utf-8");
    const description = extractDescription(content);
    const stats = fs.statSync(fileToRead);
    const name = entryName.replace(/\.disabled$/, "");

    skills.push({
      name,
      description,
      sourceDir: fullPath,
      watchDirPath: dirPath,
      alreadyInstalled: installedNames.has(name),
      sizeBytes: stats.size,
      estimatedTokens: Math.ceil(stats.size / 4),
    });
  }

  // Update lastScanned
  const dirs = getWatchDirs(agentId);
  const dir = dirs.find((d) => d.path === dirPath);
  if (dir) {
    dir.lastScanned = new Date().toISOString();
    fs.writeFileSync(watchDirsFile(agentId), JSON.stringify({ dirs }, null, 2), "utf-8");
  }

  return skills;
}

export function scanAllWatchDirs(agentId: string): { watchDir: WatchDir; skills: DiscoveredSkill[] }[] {
  const dirs = getWatchDirs(agentId);
  return dirs.map((wd) => {
    try {
      return { watchDir: wd, skills: scanWatchDir(agentId, wd.path) };
    } catch {
      // scan failed for this dir, skip it
      return { watchDir: wd, skills: [] };
    }
  });
}

function prepareSkillDest(agentId: string, skillName: string, overwrite: boolean): { destDir: string; exists: boolean } | null {
  const agent = getAgent(agentId);
  const destDir = path.join(agent.skillsDir, skillName);
  const disabledDir = destDir + ".disabled";
  const exists = fs.existsSync(destDir) || fs.existsSync(disabledDir);

  if (exists && !overwrite) return null;

  if (exists) {
    if (fs.existsSync(destDir)) fs.rmSync(destDir, { recursive: true, force: true });
    if (fs.existsSync(disabledDir)) fs.rmSync(disabledDir, { recursive: true, force: true });
  }

  if (!fs.existsSync(agent.skillsDir)) {
    fs.mkdirSync(agent.skillsDir, { recursive: true });
  }

  return { destDir, exists };
}

export function importSkillFromDir(agentId: string, sourceDir: string, skillName: string, overwrite: boolean): ImportResult {
  if (!fs.existsSync(sourceDir)) {
    return { skillName, success: false, overwritten: false, error: "Source directory does not exist" };
  }
  const safeName = sanitizeFileName(skillName);
  if (!safeName || safeName !== skillName) {
    return { skillName, success: false, overwritten: false, error: "Invalid skill name" };
  }
  const prepared = prepareSkillDest(agentId, safeName, overwrite);
  if (!prepared) return { skillName, success: false, overwritten: false, error: "already exists" };

  copyDirRecursive(sourceDir, prepared.destDir);

  return { skillName: safeName, success: true, overwritten: prepared.exists };
}

export function importSkillFromContent(agentId: string, skillName: string, content: string, overwrite: boolean): ImportResult {
  const safeName = sanitizeFileName(skillName);
  if (!safeName) return { skillName, success: false, overwritten: false, error: "Invalid skill name" };

  const prepared = prepareSkillDest(agentId, safeName, overwrite);
  if (!prepared) return { skillName: safeName, success: false, overwritten: false, error: "already exists" };

  fs.mkdirSync(prepared.destDir, { recursive: true });
  fs.writeFileSync(path.join(prepared.destDir, "SKILL.md"), content, "utf-8");

  return { skillName: safeName, success: true, overwritten: prepared.exists };
}

// --- Skills ---

export function scanSkills(agentId: string): SkillInfo[] {
  const agent = getAgent(agentId);
  if (!fs.existsSync(agent.skillsDir)) return [];
  const categoriesConfig = getCategories(agentId);
  const metaDisabled = new Set(categoriesConfig.disabledSkills || []);

  const entries = fs.readdirSync(agent.skillsDir);
  const skills: SkillInfo[] = [];
  const seen = new Set<string>();

  for (const entryName of entries) {
    const fullPath = path.join(agent.skillsDir, entryName);
    if (!fs.statSync(fullPath).isDirectory()) continue;

    const nativeDisabled = entryName.endsWith(".disabled");
    const name = entryName.replace(/\.disabled$/, "");
    if (seen.has(name)) continue;
    seen.add(name);

    const isEnabled = agent.supportsDisabled ? !nativeDisabled : !metaDisabled.has(name);
    const categoryId = categoriesConfig.assignments[name] || "other";
    const isGlobal = categoriesConfig.globalSkills.includes(name);
    const skill = parseSkillDir(entryName, fullPath, isEnabled, categoryId, isGlobal);
    if (skill) skills.push(skill);
  }

  return skills.sort((a, b) => a.categoryId.localeCompare(b.categoryId) || a.name.localeCompare(b.name));
}

// --- Skill Content ---

export function getSkillContent(agentId: string, skillName: string): { content: string; fileName: string } | null {
  const agent = getAgent(agentId);
  skillName = sanitizeFileName(skillName);
  const normalDir = path.join(agent.skillsDir, skillName);
  const disabledDir = normalDir + ".disabled";
  const dirPath = fs.existsSync(normalDir) ? normalDir : fs.existsSync(disabledDir) ? disabledDir : null;
  if (!dirPath) return null;

  const skillFile = path.join(dirPath, "SKILL.md");
  const readmeFile = path.join(dirPath, "README.md");
  const fileToRead = fs.existsSync(skillFile) ? skillFile : fs.existsSync(readmeFile) ? readmeFile : null;
  if (!fileToRead) return null;

  return {
    content: fs.readFileSync(fileToRead, "utf-8"),
    fileName: path.basename(fileToRead),
  };
}

// --- Profiles ---

export function getProfiles(agentId: string): Profile[] {
  const dir = profilesDir(agentId);
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json") && f !== "categories.json" && f !== "watch-dirs.json");
  const profiles: Profile[] = [];

  for (const file of files) {
    try {
      const content = fs.readFileSync(path.join(dir, file), "utf-8");
      const parsed = JSON.parse(content);
      if (parsed.name && Array.isArray(parsed.skills)) {
        profiles.push(parsed as Profile);
      }
    } catch {
      // skip invalid files
    }
  }

  return profiles.sort((a, b) => a.name.localeCompare(b.name));
}

export function getProfile(agentId: string, name: string): Profile | null {
  const safeName = sanitizeFileName(name);
  const filePath = path.join(profilesDir(agentId), `${safeName}.json`);
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

export function saveProfile(agentId: string, profile: Profile): void {
  const safeName = sanitizeFileName(profile.name);
  if (!safeName) throw new Error("Invalid profile name");
  const filePath = path.join(profilesDir(agentId), `${safeName}.json`);
  fs.writeFileSync(filePath, JSON.stringify(profile, null, 2), "utf-8");
}

export function deleteProfile(agentId: string, name: string): boolean {
  const safeName = sanitizeFileName(name);
  const filePath = path.join(profilesDir(agentId), `${safeName}.json`);
  if (!fs.existsSync(filePath)) return false;
  fs.unlinkSync(filePath);
  return true;
}

export function applyProfile(agentId: string, profileName: string): { enabled: string[]; disabled: string[] } {
  const profile = getProfile(agentId, profileName);
  if (!profile) throw new Error(`Profile "${profileName}" not found`);

  const allSkills = scanSkills(agentId);
  const globPattern = profile.skills.includes("*");
  const enabled: string[] = [];
  const disabled: string[] = [];

  for (const skill of allSkills) {
    const shouldEnable = globPattern || profile.skills.includes(skill.name) ||
      profile.skills.some((p) => p.endsWith("*") && skill.name.startsWith(p.slice(0, -1)));

    if (shouldEnable && !skill.enabled) {
      enableSkill(agentId, skill.name);
    } else if (!shouldEnable && skill.enabled) {
      disableSkill(agentId, skill.name);
    }

    if (shouldEnable) {
      enabled.push(skill.name);
    } else {
      disabled.push(skill.name);
    }
  }

  return { enabled, disabled };
}

export function enableSkill(agentId: string, skillName: string): boolean {
  skillName = sanitizeFileName(skillName);
  const agent = getAgent(agentId);

  if (agent.supportsDisabled) {
    const skillDir = path.join(agent.skillsDir, skillName);
    const disabledDir = skillDir + ".disabled";
    if (fs.existsSync(disabledDir) && !fs.existsSync(skillDir)) {
      fs.renameSync(disabledDir, skillDir);
      return true;
    }
    return false;
  }

  // 不支持原生禁用的 Agent：通过元数据标记管理
  const config = getCategories(agentId);
  config.disabledSkills = (config.disabledSkills || []).filter((s) => s !== skillName);
  saveCategories(agentId, config);
  return true;
}

export function disableSkill(agentId: string, skillName: string): boolean {
  skillName = sanitizeFileName(skillName);
  const agent = getAgent(agentId);

  if (agent.supportsDisabled) {
    const skillDir = path.join(agent.skillsDir, skillName);
    const disabledDir = skillDir + ".disabled";
    if (fs.existsSync(skillDir) && !fs.existsSync(disabledDir)) {
      fs.renameSync(skillDir, disabledDir);
      return true;
    }
    return false;
  }

  // 不支持原生禁用的 Agent：通过元数据标记管理
  const config = getCategories(agentId);
  if (!config.disabledSkills) config.disabledSkills = [];
  if (!config.disabledSkills.includes(skillName)) {
    config.disabledSkills.push(skillName);
  }
  saveCategories(agentId, config);
  return true;
}

export function batchToggleSkills(agentId: string, names: string[], enabled: boolean): { name: string; success: boolean }[] {
  return names.map((name) => {
    const ok = enabled ? enableSkill(agentId, name) : disableSkill(agentId, name);
    return { name, success: ok };
  });
}

export function deleteSkill(agentId: string, skillName: string): boolean {
  const agent = getAgent(agentId);
  skillName = sanitizeFileName(skillName);
  const skillDir = path.join(agent.skillsDir, skillName);
  const disabledDir = skillDir + ".disabled";
  const dirPath = fs.existsSync(skillDir) ? skillDir : fs.existsSync(disabledDir) ? disabledDir : null;
  if (!dirPath) return false;
  fs.rmSync(dirPath, { recursive: true, force: true });
  // Clean up category assignment
  const config = getCategories(agentId);
  delete config.assignments[skillName];
  config.globalSkills = config.globalSkills.filter((s) => s !== skillName);
  config.disabledSkills = (config.disabledSkills || []).filter((s) => s !== skillName);
  saveCategories(agentId, config);
  return true;
}

// --- Project Skill Schemes ---

export function getProjectSchemes(agentId: string): ProjectSkillScheme[] {
  const dir = projectSkillsDir(agentId);
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));
  const schemes: ProjectSkillScheme[] = [];
  for (const file of files) {
    const content = fs.readFileSync(path.join(dir, file), "utf-8");
    schemes.push(JSON.parse(content));
  }
  return schemes.sort((a, b) => a.name.localeCompare(b.name));
}

export function getProjectScheme(agentId: string, name: string): ProjectSkillScheme | null {
  const safeName = sanitizeFileName(name);
  const filePath = path.join(projectSkillsDir(agentId), `${safeName}.json`);
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

export function saveProjectScheme(agentId: string, scheme: ProjectSkillScheme): void {
  const safeName = sanitizeFileName(scheme.name);
  if (!safeName) throw new Error("Invalid scheme name");
  const filePath = path.join(projectSkillsDir(agentId), `${safeName}.json`);
  fs.writeFileSync(filePath, JSON.stringify(scheme, null, 2), "utf-8");
}

export function deleteProjectScheme(agentId: string, name: string): boolean {
  const safeName = sanitizeFileName(name);
  const filePath = path.join(projectSkillsDir(agentId), `${safeName}.json`);
  if (!fs.existsSync(filePath)) return false;
  fs.unlinkSync(filePath);
  return true;
}

function copyDirRecursive(src: string, dest: string): void {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function sanitizeFileName(name: string): string {
  return name.replace(/[<>:"/\\|?*\x00-\x1f]/g, "").replace(/\.\./g, "");
}

export function applyProjectScheme(
  agentId: string,
  name: string,
  targetPath: string,
  targetAgentId: string = "claude"
): { copied: string[]; skipped: string[]; targetPath: string; targetSkillsDir: string } {
  const scheme = getProjectScheme(agentId, name);
  if (!scheme) throw new Error(`Scheme "${name}" not found`);

  const targetDirName = TARGET_DIR_NAMES[targetAgentId];
  if (!targetDirName) {
    throw new Error(`Unsupported target agent: ${targetAgentId}`);
  }

  const resolvedTarget = path.resolve(targetPath);

  const homeWithSep = os.homedir() + path.sep;
  if (resolvedTarget !== os.homedir() && !resolvedTarget.startsWith(homeWithSep)) {
    throw new Error(`Target directory must be within your home directory`);
  }

  if (!fs.existsSync(resolvedTarget)) {
    throw new Error(`Target directory does not exist: ${resolvedTarget}`);
  }

  const skillsDir = path.join(resolvedTarget, targetDirName, "skills");
  fs.mkdirSync(skillsDir, { recursive: true });

  const sourceAgent = getAgent(agentId);
  const copied: string[] = [];
  const skipped: string[] = [];

  for (const skillName of scheme.skills) {
    if (sanitizeFileName(skillName) !== skillName) {
      skipped.push(skillName);
      continue;
    }
    const normalDir = path.join(sourceAgent.skillsDir, skillName);
    const disabledDir = normalDir + ".disabled";
    const srcDir = fs.existsSync(normalDir) ? normalDir : fs.existsSync(disabledDir) ? disabledDir : null;

    if (!srcDir) {
      skipped.push(skillName);
      continue;
    }

    const destDir = path.join(skillsDir, skillName);
    copyDirRecursive(srcDir, destDir);
    copied.push(skillName);
  }

  scheme.targetPath = resolvedTarget;
  scheme.updatedAt = new Date().toISOString();
  saveProjectScheme(agentId, scheme);

  return { copied, skipped, targetPath: resolvedTarget, targetSkillsDir: skillsDir };
}
