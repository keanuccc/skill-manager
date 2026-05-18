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

export type Lang = "en" | "zh";

export interface SkillhubCategory {
  id: string;
  name: string;
  nameZh: string;
  icon: string;
}

export interface MarketplaceSkill {
  name: string;
  description?: string;
  url?: string;
}

export interface MarketplaceSource {
  name: string;
  url: string;
  category?: string;
  skills: MarketplaceSkill[];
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
