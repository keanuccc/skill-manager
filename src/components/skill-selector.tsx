"use client";

import { type SkillInfo, type CategoryItem, type Lang } from "@/lib/types";
import { t } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

interface SkillSelectorProps {
  skills: SkillInfo[];
  categories: CategoryItem[];
  selected: Set<string>;
  onSelectedChange: (selected: Set<string>) => void;
  lang: Lang;
}

export function SkillSelector({
  skills,
  categories,
  selected,
  onSelectedChange,
  lang,
}: SkillSelectorProps) {
  const sortedCategories = [...categories].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{t(lang, "selectSkills")}</span>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="ghost"
            className="h-7 text-xs"
            onClick={() => onSelectedChange(new Set(skills.map((s) => s.name)))}
          >
            {lang === "zh" ? "全选" : "Select All"}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-7 text-xs"
            onClick={() => onSelectedChange(new Set())}
          >
            {lang === "zh" ? "清空" : "Clear"}
          </Button>
        </div>
      </div>
      <div className="text-xs text-muted-foreground">
        {lang === "zh"
          ? `已选 ${selected.size} 个技能`
          : `${selected.size} skill${selected.size !== 1 ? "s" : ""} selected`}
      </div>
      <div className="space-y-1 max-h-64 overflow-y-auto">
        {sortedCategories.map((cat) => {
          const catSkills = skills.filter((s) => s.categoryId === cat.id);
          if (catSkills.length === 0) return null;
          const allSelected = catSkills.every((s) => selected.has(s.name));
          const someSelected = catSkills.some((s) => selected.has(s.name));
          return (
            <div key={cat.id}>
              <div className="flex items-center gap-2 py-1">
                <input
                  type="checkbox"
                  checked={allSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = someSelected && !allSelected;
                  }}
                  onChange={() => {
                    if (allSelected) {
                      onSelectedChange(new Set([...selected].filter((n) => !catSkills.some((s) => s.name === n))));
                    } else {
                      onSelectedChange(new Set([...selected, ...catSkills.map((s) => s.name)]));
                    }
                  }}
                  className="rounded"
                />
                <span className="text-xs font-semibold text-muted-foreground">{cat.name}</span>
              </div>
              <div className="ml-5 space-y-0.5">
                {catSkills.map((skill) => (
                  <label
                    key={skill.name}
                    className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 transition-colors hover:bg-accent/50"
                  >
                    <input
                      type="checkbox"
                      className="size-3.5 rounded border-border text-primary accent-primary"
                      checked={selected.has(skill.name)}
                      onChange={() => {
                        const next = new Set(selected);
                        if (next.has(skill.name)) next.delete(skill.name);
                        else next.add(skill.name);
                        onSelectedChange(next);
                      }}
                    />
                    <span className="flex-1 text-sm">{skill.name}</span>
                    <span className="font-code text-[11px] text-muted-foreground tabular-nums">
                      ~{skill.estimatedTokens.toLocaleString()} {t(lang, "tokens")}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
