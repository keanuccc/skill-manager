import fs from "fs";
import path from "path";
import os from "os";
import matter from "gray-matter";

const CLAUDE_DIR = path.join(os.homedir(), ".claude");
const SKILLS_DIR = path.join(CLAUDE_DIR, "skills");
const PROFILES_DIR = path.join(CLAUDE_DIR, "skill-profiles");
const PROJECT_SKILLS_DIR = path.join(CLAUDE_DIR, "project-skills");
const CATEGORIES_FILE = path.join(PROFILES_DIR, "categories.json");
const WATCH_DIRS_FILE = path.join(PROFILES_DIR, "watch-dirs.json");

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

function ensureProfilesDir() {
  if (!fs.existsSync(PROFILES_DIR)) {
    fs.mkdirSync(PROFILES_DIR, { recursive: true });
  }
}

function ensureProjectSkillsDir() {
  if (!fs.existsSync(PROJECT_SKILLS_DIR)) {
    fs.mkdirSync(PROJECT_SKILLS_DIR, { recursive: true });
  }
}

function ensureWatchDirsFile() {
  ensureProfilesDir();
  if (!fs.existsSync(WATCH_DIRS_FILE)) {
    fs.writeFileSync(WATCH_DIRS_FILE, JSON.stringify({ dirs: [] }, null, 2), "utf-8");
  }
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

let categoriesCache: CategoriesConfig | null = null;

export function getCategories(): CategoriesConfig {
  if (categoriesCache) return categoriesCache;
  ensureProfilesDir();
  if (fs.existsSync(CATEGORIES_FILE)) {
    const config = JSON.parse(fs.readFileSync(CATEGORIES_FILE, "utf-8"));
    if (!config.globalSkills) config.globalSkills = [];
    categoriesCache = config;
    return config;
  }

  // First-time migration from legacy categorize()
  const entries = fs.readdirSync(SKILLS_DIR);
  const assignments: Record<string, string> = {};
  for (const e of entries) {
    const full = path.join(SKILLS_DIR, e);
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
  };
  saveCategories(config);
  return config;
}

export function saveCategories(config: CategoriesConfig): void {
  ensureProfilesDir();
  fs.writeFileSync(CATEGORIES_FILE, JSON.stringify(config, null, 2), "utf-8");
  categoriesCache = config;
}

export function createCategory(name: string): CategoryItem {
  const config = getCategories();
  const id = slugify(name) || "cat";
  let finalId = id;
  let suffix = 1;
  while (config.categories.some((c) => c.id === finalId)) {
    finalId = `${id}-${suffix++}`;
  }
  const maxOrder = config.categories.reduce((max, c) => Math.max(max, c.order), -1);
  const item: CategoryItem = { id: finalId, name, order: maxOrder + 1 };
  config.categories.push(item);
  saveCategories(config);
  return item;
}

export function renameCategory(id: string, newName: string): void {
  if (id === "other") return;
  const config = getCategories();
  const cat = config.categories.find((c) => c.id === id);
  if (!cat) return;
  cat.name = newName;
  saveCategories(config);
}

export function deleteCategory(id: string): void {
  if (id === "other") return;
  const config = getCategories();
  config.categories = config.categories.filter((c) => c.id !== id);
  // Reassign skills to "other"
  for (const key of Object.keys(config.assignments)) {
    if (config.assignments[key] === id) {
      config.assignments[key] = "other";
    }
  }
  saveCategories(config);
}

export function assignSkillToCategory(skillName: string, categoryId: string): void {
  skillName = sanitizeFileName(skillName);
  const config = getCategories();
  if (!config.categories.some((c) => c.id === categoryId)) return;
  config.assignments[skillName] = categoryId;
  saveCategories(config);
}

export function markSkillGlobal(skillName: string): void {
  skillName = sanitizeFileName(skillName);
  const config = getCategories();
  if (!config.globalSkills.includes(skillName)) {
    config.globalSkills.push(skillName);
    saveCategories(config);
  }
}

export function unmarkSkillGlobal(skillName: string): void {
  skillName = sanitizeFileName(skillName);
  const config = getCategories();
  config.globalSkills = config.globalSkills.filter((s) => s !== skillName);
  saveCategories(config);
}

export function reorderCategories(orderedIds: string[]): void {
  const config = getCategories();
  const catMap = new Map(config.categories.map((c) => [c.id, c]));
  for (let idx = 0; idx < orderedIds.length; idx++) {
    const cat = catMap.get(orderedIds[idx]);
    if (cat) cat.order = idx;
  }
  config.categories.sort((a, b) => a.order - b.order);
  saveCategories(config);
}

// --- Watch Dirs ---

export function getWatchDirs(): WatchDir[] {
  ensureWatchDirsFile();
  const data = JSON.parse(fs.readFileSync(WATCH_DIRS_FILE, "utf-8"));
  return data.dirs || [];
}

export function addWatchDir(dirPath: string, label: string): WatchDir {
  const resolved = path.resolve(dirPath);
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isDirectory()) {
    throw new Error(`Directory does not exist: ${resolved}`);
  }
  const dirs = getWatchDirs();
  if (dirs.some((d) => d.path === resolved)) {
    throw new Error("Directory already added");
  }
  const entry: WatchDir = { path: resolved, label: label || path.basename(resolved), lastScanned: "" };
  dirs.push(entry);
  ensureProfilesDir();
  fs.writeFileSync(WATCH_DIRS_FILE, JSON.stringify({ dirs }, null, 2), "utf-8");
  return entry;
}

export function removeWatchDir(dirPath: string): boolean {
  const dirs = getWatchDirs();
  const filtered = dirs.filter((d) => d.path !== dirPath);
  if (filtered.length === dirs.length) return false;
  ensureProfilesDir();
  fs.writeFileSync(WATCH_DIRS_FILE, JSON.stringify({ dirs: filtered }, null, 2), "utf-8");
  return true;
}

export function scanWatchDir(dirPath: string): DiscoveredSkill[] {
  if (!fs.existsSync(dirPath) || !fs.statSync(dirPath).isDirectory()) {
    throw new Error(`Directory does not exist: ${dirPath}`);
  }
  const installedNames = new Set(scanSkills().map((s) => s.name));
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
  const dirs = getWatchDirs();
  const dir = dirs.find((d) => d.path === dirPath);
  if (dir) {
    dir.lastScanned = new Date().toISOString();
    ensureProfilesDir();
    fs.writeFileSync(WATCH_DIRS_FILE, JSON.stringify({ dirs }, null, 2), "utf-8");
  }

  return skills;
}

export function scanAllWatchDirs(): { watchDir: WatchDir; skills: DiscoveredSkill[] }[] {
  const dirs = getWatchDirs();
  return dirs.map((wd) => {
    try {
      return { watchDir: wd, skills: scanWatchDir(wd.path) };
    } catch {
      // scan failed for this dir, skip it
      return { watchDir: wd, skills: [] };
    }
  });
}

function prepareSkillDest(skillName: string, overwrite: boolean): { destDir: string; exists: boolean } | null {
  const destDir = path.join(SKILLS_DIR, skillName);
  const disabledDir = destDir + ".disabled";
  const exists = fs.existsSync(destDir) || fs.existsSync(disabledDir);

  if (exists && !overwrite) return null;

  if (exists) {
    if (fs.existsSync(destDir)) fs.rmSync(destDir, { recursive: true, force: true });
    if (fs.existsSync(disabledDir)) fs.rmSync(disabledDir, { recursive: true, force: true });
  }

  if (!fs.existsSync(SKILLS_DIR)) {
    fs.mkdirSync(SKILLS_DIR, { recursive: true });
  }

  return { destDir, exists };
}

export function importSkillFromDir(sourceDir: string, skillName: string, overwrite: boolean): ImportResult {
  if (!fs.existsSync(sourceDir)) {
    return { skillName, success: false, overwritten: false, error: "Source directory does not exist" };
  }
  const safeName = sanitizeFileName(skillName);
  if (!safeName || safeName !== skillName) {
    return { skillName, success: false, overwritten: false, error: "Invalid skill name" };
  }
  const prepared = prepareSkillDest(safeName, overwrite);
  if (!prepared) return { skillName, success: false, overwritten: false, error: "already exists" };

  copyDirRecursive(sourceDir, prepared.destDir);

  return { skillName: safeName, success: true, overwritten: prepared.exists };
}

export function importSkillFromContent(skillName: string, content: string, overwrite: boolean): ImportResult {
  const safeName = sanitizeFileName(skillName);
  if (!safeName) return { skillName, success: false, overwritten: false, error: "Invalid skill name" };

  const prepared = prepareSkillDest(safeName, overwrite);
  if (!prepared) return { skillName: safeName, success: false, overwritten: false, error: "already exists" };

  fs.mkdirSync(prepared.destDir, { recursive: true });
  fs.writeFileSync(path.join(prepared.destDir, "SKILL.md"), content, "utf-8");

  return { skillName: safeName, success: true, overwritten: prepared.exists };
}

// --- Skills ---

export function scanSkills(): SkillInfo[] {
  if (!fs.existsSync(SKILLS_DIR)) return [];
  const categoriesConfig = getCategories();

  const entries = fs.readdirSync(SKILLS_DIR);
  const skills: SkillInfo[] = [];
  const seen = new Set<string>();

  for (const entryName of entries) {
    const fullPath = path.join(SKILLS_DIR, entryName);
    if (!fs.statSync(fullPath).isDirectory()) continue;

    const isEnabled = !entryName.endsWith(".disabled");
    const name = entryName.replace(/\.disabled$/, "");
    if (seen.has(name)) continue;
    seen.add(name);

    const categoryId = categoriesConfig.assignments[name] || "other";
    const isGlobal = categoriesConfig.globalSkills.includes(name);
    const skill = parseSkillDir(entryName, fullPath, isEnabled, categoryId, isGlobal);
    if (skill) skills.push(skill);
  }

  return skills.sort((a, b) => a.categoryId.localeCompare(b.categoryId) || a.name.localeCompare(b.name));
}

// --- Skill Content ---

export function getSkillContent(skillName: string): { content: string; fileName: string } | null {
  skillName = sanitizeFileName(skillName);
  const normalDir = path.join(SKILLS_DIR, skillName);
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

export function getProfiles(): Profile[] {
  ensureProfilesDir();
  const files = fs.readdirSync(PROFILES_DIR).filter((f) => f.endsWith(".json") && f !== "categories.json" && f !== "watch-dirs.json");
  const profiles: Profile[] = [];

  for (const file of files) {
    try {
      const content = fs.readFileSync(path.join(PROFILES_DIR, file), "utf-8");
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

export function getProfile(name: string): Profile | null {
  const safeName = sanitizeFileName(name);
  const filePath = path.join(PROFILES_DIR, `${safeName}.json`);
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

export function saveProfile(profile: Profile): void {
  ensureProfilesDir();
  const safeName = sanitizeFileName(profile.name);
  if (!safeName) throw new Error("Invalid profile name");
  const filePath = path.join(PROFILES_DIR, `${safeName}.json`);
  fs.writeFileSync(filePath, JSON.stringify(profile, null, 2), "utf-8");
}

export function deleteProfile(name: string): boolean {
  const safeName = sanitizeFileName(name);
  const filePath = path.join(PROFILES_DIR, `${safeName}.json`);
  if (!fs.existsSync(filePath)) return false;
  fs.unlinkSync(filePath);
  return true;
}

export function applyProfile(profileName: string): { enabled: string[]; disabled: string[] } {
  const profile = getProfile(profileName);
  if (!profile) throw new Error(`Profile "${profileName}" not found`);

  const allSkills = scanSkills();
  const globPattern = profile.skills.includes("*");
  const enabled: string[] = [];
  const disabled: string[] = [];

  for (const skill of allSkills) {
    const shouldEnable = globPattern || profile.skills.includes(skill.name) ||
      profile.skills.some((p) => p.endsWith("*") && skill.name.startsWith(p.slice(0, -1)));

    if (shouldEnable && !skill.enabled) {
      enableSkill(skill.name);
    } else if (!shouldEnable && skill.enabled) {
      disableSkill(skill.name);
    }

    if (shouldEnable) {
      enabled.push(skill.name);
    } else {
      disabled.push(skill.name);
    }
  }

  return { enabled, disabled };
}

export function enableSkill(skillName: string): boolean {
  skillName = sanitizeFileName(skillName);
  const skillDir = path.join(SKILLS_DIR, skillName);
  const disabledDir = skillDir + ".disabled";
  if (fs.existsSync(disabledDir) && !fs.existsSync(skillDir)) {
    fs.renameSync(disabledDir, skillDir);
    return true;
  }
  return false;
}

export function disableSkill(skillName: string): boolean {
  skillName = sanitizeFileName(skillName);
  const skillDir = path.join(SKILLS_DIR, skillName);
  const disabledDir = skillDir + ".disabled";
  if (fs.existsSync(skillDir) && !fs.existsSync(disabledDir)) {
    fs.renameSync(skillDir, disabledDir);
    return true;
  }
  return false;
}

export function batchToggleSkills(names: string[], enabled: boolean): { name: string; success: boolean }[] {
  return names.map((name) => {
    const ok = enabled ? enableSkill(name) : disableSkill(name);
    return { name, success: ok };
  });
}

export function deleteSkill(skillName: string): boolean {
  skillName = sanitizeFileName(skillName);
  const skillDir = path.join(SKILLS_DIR, skillName);
  const disabledDir = skillDir + ".disabled";
  const dirPath = fs.existsSync(skillDir) ? skillDir : fs.existsSync(disabledDir) ? disabledDir : null;
  if (!dirPath) return false;
  fs.rmSync(dirPath, { recursive: true, force: true });
  // Clean up category assignment
  const config = getCategories();
  delete config.assignments[skillName];
  config.globalSkills = config.globalSkills.filter((s) => s !== skillName);
  saveCategories(config);
  return true;
}

// --- Project Skill Schemes ---

export function getProjectSchemes(): ProjectSkillScheme[] {
  ensureProjectSkillsDir();
  const files = fs.readdirSync(PROJECT_SKILLS_DIR).filter((f) => f.endsWith(".json"));
  const schemes: ProjectSkillScheme[] = [];
  for (const file of files) {
    const content = fs.readFileSync(path.join(PROJECT_SKILLS_DIR, file), "utf-8");
    schemes.push(JSON.parse(content));
  }
  return schemes.sort((a, b) => a.name.localeCompare(b.name));
}

export function getProjectScheme(name: string): ProjectSkillScheme | null {
  const safeName = sanitizeFileName(name);
  const filePath = path.join(PROJECT_SKILLS_DIR, `${safeName}.json`);
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

export function saveProjectScheme(scheme: ProjectSkillScheme): void {
  ensureProjectSkillsDir();
  const safeName = sanitizeFileName(scheme.name);
  if (!safeName) throw new Error("Invalid scheme name");
  const filePath = path.join(PROJECT_SKILLS_DIR, `${safeName}.json`);
  fs.writeFileSync(filePath, JSON.stringify(scheme, null, 2), "utf-8");
}

export function deleteProjectScheme(name: string): boolean {
  const safeName = sanitizeFileName(name);
  const filePath = path.join(PROJECT_SKILLS_DIR, `${safeName}.json`);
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
  name: string,
  targetPath: string
): { copied: string[]; skipped: string[]; targetPath: string } {
  const scheme = getProjectScheme(name);
  if (!scheme) throw new Error(`Scheme "${name}" not found`);

  const resolvedTarget = path.resolve(targetPath);

  const homeWithSep = os.homedir() + path.sep;
  if (resolvedTarget !== os.homedir() && !resolvedTarget.startsWith(homeWithSep)) {
    throw new Error(`Target directory must be within your home directory`);
  }

  if (!fs.existsSync(resolvedTarget)) {
    throw new Error(`Target directory does not exist: ${resolvedTarget}`);
  }

  const skillsDir = path.join(resolvedTarget, ".claude", "skills");
  fs.mkdirSync(skillsDir, { recursive: true });

  const copied: string[] = [];
  const skipped: string[] = [];

  for (const skillName of scheme.skills) {
    if (sanitizeFileName(skillName) !== skillName) {
      skipped.push(skillName);
      continue;
    }
    const normalDir = path.join(SKILLS_DIR, skillName);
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
  saveProjectScheme(scheme);

  return { copied, skipped, targetPath: resolvedTarget };
}
