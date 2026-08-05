"use client";

import { useDroppable } from "@dnd-kit/core";
import { ChevronDown, Pencil, Trash2, MousePointer2 } from "lucide-react";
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
      className={`group/cat relative overflow-hidden rounded-2xl border bg-card/50 backdrop-blur-sm transition-all duration-300 ${
        isOver
          ? "border-primary/60 bg-primary/[0.06] shadow-[0_0_0_3px_color-mix(in_oklab,var(--primary)_16%,transparent),0_16px_40px_-16px_color-mix(in_oklab,var(--primary)_30%,transparent)]"
          : "border-border/70 hover:border-border hover:shadow-elevation"
      }`}
    >
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r transition-opacity duration-300 ${
          isOver ? "from-transparent via-primary/60 to-transparent opacity-100" : "from-transparent via-primary/25 to-transparent opacity-40"
        }`}
      />
      <div
        className="flex w-full cursor-pointer select-none items-center gap-2.5 rounded-t-2xl px-4 py-3.5 transition-colors hover:bg-accent/40"
        onClick={onToggleCollapse}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onToggleCollapse();
          }
        }}
      >
        <ChevronDown
          size={16}
          className={`shrink-0 rounded-md border border-border/60 bg-background/40 p-0.5 text-muted-foreground transition-all duration-200 ${
            collapsed ? "-rotate-90" : ""
          } ${isOver ? "border-primary/40 text-primary" : ""}`}
        />
        <span className="display text-sm font-semibold tracking-tight">{category.name}</span>
        <Badge
          variant="outline"
          className="font-code text-[11px] tabular-nums"
        >
          {skills.filter((s) => s.enabled).length}/{skills.length}
        </Badge>
        <span className="text-[10px] font-medium text-muted-foreground/60 uppercase tracking-[0.12em]">
          {lang === "zh" ? "已启用/总数" : "on / total"}
        </span>
        {!isDefault && (
          <div
            className="ml-auto flex items-center gap-1 opacity-0 transition-opacity duration-200 group-hover/cat:opacity-100 focus-within:opacity-100"
            onClick={(e) => e.stopPropagation()}
          >
            <Button
              size="icon"
              variant="ghost"
              className="size-6"
              onClick={onRename}
              aria-label={lang === "zh" ? "重命名" : "Rename"}
            >
              <Pencil size={12} />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="size-6 text-muted-foreground hover:text-destructive"
              onClick={onDelete}
              aria-label={lang === "zh" ? "删除" : "Delete"}
            >
              <Trash2 size={12} />
            </Button>
          </div>
        )}
        {isDefault && skills.length > 0 && (
          <span className="ml-auto rounded-md border border-border/60 bg-background/40 px-1.5 py-0.5 text-[10px] text-muted-foreground/70">
            {lang === "zh" ? "默认分类" : "Default"}
          </span>
        )}
      </div>
      {!collapsed && (
        <div className="space-y-2 border-t border-border/40 px-4 pb-4 pt-3 animate-fade-in">
          {skills.length === 0 && (
            <div
              className={`flex items-center justify-center gap-2 rounded-xl border border-dashed py-5 text-xs transition-colors ${
                isOver
                  ? "border-primary/50 bg-primary/[0.04] text-primary"
                  : "border-border/80 bg-muted/20 text-muted-foreground"
              }`}
            >
              <MousePointer2 size={13} />
              {lang === "zh" ? "拖拽技能到此处" : "Drop skills here"}
            </div>
          )}
          {children}
        </div>
      )}
    </div>
  );
}
