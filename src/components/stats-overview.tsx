"use client";

import { type SkillInfo, type CategoriesConfig, type Lang } from "@/lib/types";
import { t } from "@/lib/i18n";

interface StatsOverviewProps {
  skills: SkillInfo[];
  categoriesConfig: CategoriesConfig;
  lang: Lang;
}

export function StatsOverview({ skills, categoriesConfig, lang }: StatsOverviewProps) {
  const enabled = skills.filter((s) => s.enabled);
  const disabled = skills.filter((s) => !s.enabled);
  const global = skills.filter((s) => s.isGlobal);
  const totalTokens = enabled.reduce((sum, s) => sum + s.estimatedTokens, 0);

  const sortedCategories = [...categoriesConfig.categories].sort((a, b) => a.order - b.order);
  const categoryData = sortedCategories.map((cat) => {
    const catSkills = skills.filter((s) => s.categoryId === cat.id);
    const catEnabled = catSkills.filter((s) => s.enabled);
    return {
      id: cat.id,
      name: cat.name,
      count: catSkills.length,
      enabled: catEnabled.length,
      tokens: catEnabled.reduce((sum, s) => sum + s.estimatedTokens, 0),
    };
  }).filter((d) => d.count > 0);

  const maxCount = Math.max(...categoryData.map((d) => d.count), 1);

  return (
    <div className="space-y-4">
      {/* Summary stats */}
      <div className="grid grid-cols-4 gap-3">
        <div className="rounded-lg border p-3 text-center">
          <div className="text-2xl font-bold">{skills.length}</div>
          <div className="text-xs text-muted-foreground">{lang === "zh" ? "总技能" : "Total"}</div>
        </div>
        <div className="rounded-lg border p-3 text-center">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">{enabled.length}</div>
          <div className="text-xs text-muted-foreground">{lang === "zh" ? "已启用" : "Enabled"}</div>
        </div>
        <div className="rounded-lg border p-3 text-center">
          <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">{disabled.length}</div>
          <div className="text-xs text-muted-foreground">{lang === "zh" ? "已禁用" : "Disabled"}</div>
        </div>
        <div className="rounded-lg border p-3 text-center">
          <div className="text-2xl font-bold">{totalTokens.toLocaleString()}</div>
          <div className="text-xs text-muted-foreground">{t(lang, "tokens")}</div>
        </div>
      </div>

      {/* Category bar chart */}
      {categoryData.length > 0 && (
        <div className="rounded-lg border p-4 space-y-2">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            {lang === "zh" ? "分类分布" : "Category Distribution"}
          </div>
          {categoryData.map((d) => (
            <div key={d.id} className="flex items-center gap-3">
              <div className="text-sm w-24 truncate text-right">{d.name}</div>
              <div className="flex-1 flex items-center gap-0.5">
                {/* Enabled portion */}
                <div
                  className="h-5 rounded bg-green-500/80 dark:bg-green-400/60"
                  style={{ width: `${(d.enabled / maxCount) * 100}%` }}
                  title={`${d.enabled} enabled`}
                />
                {/* Disabled portion */}
                {(d.count - d.enabled) > 0 && (
                  <div
                    className="h-5 rounded bg-orange-400/60 dark:bg-orange-300/40"
                    style={{ width: `${((d.count - d.enabled) / maxCount) * 100}%` }}
                    title={`${d.count - d.enabled} disabled`}
                  />
                )}
              </div>
              <div className="text-xs text-muted-foreground w-10">
                {d.enabled}/{d.count}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Global skills count */}
      {global.length > 0 && (
        <div className="rounded-lg border p-3 flex items-center gap-2">
          <div className="text-sm font-medium">{t(lang, "globalSkills")}</div>
          <div className="text-xs text-muted-foreground">
            {global.length} {lang === "zh" ? "个全局技能" : "global skills"}
          </div>
          <div className="text-xs text-muted-foreground ml-auto">
            ~{global.reduce((sum, s) => sum + s.estimatedTokens, 0).toLocaleString()} {t(lang, "tokens")}
          </div>
        </div>
      )}
    </div>
  );
}
