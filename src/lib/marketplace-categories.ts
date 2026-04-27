import { type SkillhubCategory, type MarketplaceSkill, type MarketplaceSource } from "./types";

export const SKILLHUB_CATEGORIES: SkillhubCategory[] = [
  { id: "all", name: "All", nameZh: "全部", icon: "LayoutGrid" },
  { id: "dev", name: "Development", nameZh: "开发", icon: "Code2" },
  { id: "security", name: "Security", nameZh: "安全", icon: "Shield" },
  { id: "creative", name: "Creative", nameZh: "创意", icon: "Palette" },
  { id: "scientific", name: "Scientific", nameZh: "科学计算", icon: "FlaskConical" },
  { id: "testing", name: "Testing", nameZh: "测试", icon: "TestTube2" },
  { id: "devops", name: "DevOps", nameZh: "运维", icon: "Server" },
  { id: "other", name: "Other", nameZh: "其他", icon: "MoreHorizontal" },
];

const NAME_HEURISTICS: [RegExp, string][] = [
  [/security|audit|pentest|vulnerability|reverse.?engineer|malware/i, "security"],
  [/test|spec|bdd|tdd|verification/i, "testing"],
  [/deploy|ci|docker|k8s|infra|terraform/i, "devops"],
  [/d3|chart|visual|design|slide|canvas|art|theme/i, "creative"],
  [/math|physics|science|data.?analysis|scientific|numpy|pandas/i, "scientific"],
];

export function categorizeSkill(skill: MarketplaceSkill, source: MarketplaceSource): string {
  if (source.category && source.category !== "other") return source.category;
  for (const [re, cat] of NAME_HEURISTICS) {
    if (re.test(skill.name)) return cat;
  }
  return "dev";
}

export function getCategoryForSource(source: MarketplaceSource): string {
  return source.category || "other";
}

export function getCategoryById(id: string): SkillhubCategory | undefined {
  return SKILLHUB_CATEGORIES.find((c) => c.id === id);
}
