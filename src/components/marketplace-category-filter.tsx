"use client";

import { Button } from "@/components/ui/button";
import { type SkillhubCategory, type Lang } from "@/lib/types";
import { t } from "@/lib/i18n";
import { LayoutGrid, Code2, Shield, Palette, FlaskConical, TestTube2, Server, MoreHorizontal } from "lucide-react";

const CATEGORY_ICON_MAP: Record<string, React.ElementType> = {
  LayoutGrid,
  Code2,
  Shield,
  Palette,
  FlaskConical,
  TestTube2,
  Server,
  MoreHorizontal,
};

interface MarketplaceCategoryFilterProps {
  categories: SkillhubCategory[];
  activeCategory: string;
  onCategoryChange: (id: string) => void;
  lang: Lang;
  counts?: Record<string, number>;
}

export function MarketplaceCategoryFilter({
  categories,
  activeCategory,
  onCategoryChange,
  lang,
  counts,
}: MarketplaceCategoryFilterProps) {
  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
      {categories.map((cat) => {
        const Icon = CATEGORY_ICON_MAP[cat.icon];
        const isActive = activeCategory === cat.id;
        const count = counts?.[cat.id];
        const label = lang === "zh" ? cat.nameZh : cat.name;

        return (
          <Button
            key={cat.id}
            size="sm"
            variant={isActive ? "default" : "outline"}
            className="h-7 text-xs gap-1 shrink-0"
            onClick={() => onCategoryChange(cat.id)}
          >
            {Icon && <Icon size={12} />}
            {label}
            {count !== undefined && (
              <span className="ml-0.5 opacity-70">{count}</span>
            )}
          </Button>
        );
      })}
    </div>
  );
}
