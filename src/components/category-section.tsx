"use client";

import { useDroppable } from "@dnd-kit/core";
import { ChevronRight, ChevronDown, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { type SkillInfo, type CategoryItem, type Lang } from "@/lib/types";

interface CategorySectionProps {
  category: CategoryItem;
  skills: SkillInfo[];
  collapsed: boolean;
  onToggleCollapse: () => void;
  onRename: () => void;
  onDelete: () => void;
  isDefault: boolean;
  lang: Lang;
  children: React.ReactNode;
}

export function CategorySection({
  category,
  skills,
  collapsed,
  onToggleCollapse,
  onRename,
  onDelete,
  isDefault,
  lang,
  children,
}: CategorySectionProps) {
  const { setNodeRef, isOver } = useDroppable({ id: category.id });

  return (
    <div
      ref={setNodeRef}
      className={`rounded-lg border transition-colors ${
        isOver ? "border-primary bg-primary/5 ring-1 ring-primary/30" : "border-border"
      }`}
    >
      <div
        className="flex items-center gap-2 px-4 py-2.5 cursor-pointer select-none hover:bg-accent/50 rounded-t-lg w-full"
        onClick={onToggleCollapse}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onToggleCollapse(); } }}
      >
        {collapsed ? (
          <ChevronRight size={16} className="shrink-0 text-muted-foreground" />
        ) : (
          <ChevronDown size={16} className="shrink-0 text-muted-foreground" />
        )}
        <span className="font-semibold text-sm">{category.name}</span>
        <Badge variant="secondary" className="text-xs">
          {skills.length}
        </Badge>
        {!isDefault && (
          <div className="ml-auto flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
            <Button size="icon" variant="ghost" className="h-6 w-6" onClick={onRename} aria-label={lang === "zh" ? "重命名" : "Rename"}>
              <Pencil size={12} />
            </Button>
            <Button size="icon" variant="ghost" className="h-6 w-6" onClick={onDelete} aria-label={lang === "zh" ? "删除" : "Delete"}>
              <Trash2 size={12} />
            </Button>
          </div>
        )}
      </div>
      {!collapsed && (
        <div className="px-4 pb-3 space-y-2">
          {skills.length === 0 && (
            <div className="text-center py-4 text-xs text-muted-foreground border border-dashed rounded-md">
              {lang === "zh" ? "拖拽技能到此处" : "Drop skills here"}
            </div>
          )}
          {children}
        </div>
      )}
    </div>
  );
}
