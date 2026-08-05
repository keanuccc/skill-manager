"use client";

import React from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Globe, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { type SkillInfo, type CategoryItem, type Lang } from "@/lib/types";
import { t, getSkillDescription } from "@/lib/i18n";

interface SkillCardDraggableProps {
  skill: SkillInfo;
  categories: CategoryItem[];
  lang: Lang;
  maxTokens?: number;
  onToggle: (name: string, enabled: boolean) => void;
  onAssign: (skillName: string, categoryId: string) => void;
  onToggleGlobal?: (name: string, isGlobal: boolean) => void;
  onViewSkill?: (skill: SkillInfo) => void;
  onDelete?: (name: string) => void;
  showCategorySelect?: boolean;
}

export const SkillCardDraggable = React.memo(function SkillCardDraggable({
  skill,
  categories,
  lang,
  maxTokens = 0,
  onToggle,
  onAssign,
  onToggleGlobal,
  onViewSkill,
  onDelete,
  showCategorySelect = false,
}: SkillCardDraggableProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: skill.name,
    data: { skill },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 20 : undefined,
  };

  const initial = skill.name.charAt(0).toUpperCase();
  const tokenPct = maxTokens > 0 ? Math.min(100, Math.round((skill.estimatedTokens / maxTokens) * 100)) : 0;

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={`group relative overflow-hidden transition-all duration-300 ${
        skill.enabled
          ? "bg-card/90 hover:border-primary/30 hover:shadow-[0_14px_38px_-14px_rgb(0_0_0/0.25),0_0_0_1px_color-mix(in_oklab,var(--primary)_10%,transparent)]"
          : "opacity-75 saturate-[0.65] hover:opacity-95 hover:saturate-100"
      }`}
    >
      <span
        aria-hidden
        className={`absolute left-0 top-0 h-full w-[3px] transition-all duration-300 ${
          skill.enabled
            ? "bg-gradient-to-b from-primary via-primary/70 to-primary/20 shadow-[0_0_12px_color-mix(in_oklab,var(--primary)_45%,transparent)]"
            : "bg-muted-foreground/15"
        }`}
      />
      <span aria-hidden className="sheen pointer-events-none absolute inset-0" />
      <CardContent className="flex items-center justify-between gap-2 py-3 pl-4 pr-4">
        <button
          className="shrink-0 cursor-grab text-muted-foreground opacity-0 transition-all duration-200 hover:text-primary active:cursor-grabbing group-hover:opacity-50"
          {...listeners}
          {...attributes}
          aria-label={t(lang, "dragToReassign")}
        >
          <GripVertical size={16} />
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <span
              className={`flex size-7 shrink-0 items-center justify-center rounded-lg border font-code text-[11px] font-semibold transition-all duration-300 group-hover:scale-105 ${
                skill.enabled
                  ? "border-primary/25 bg-gradient-to-br from-primary/25 via-primary/12 to-primary/5 text-primary shadow-[0_0_12px_-4px_color-mix(in_oklab,var(--primary)_45%,transparent)]"
                  : "border-border/70 bg-muted/40 text-muted-foreground"
              }`}
            >
              {initial}
            </span>
            <button
              className="cursor-pointer text-left text-sm font-semibold tracking-tight transition-colors hover:text-primary hover:underline underline-offset-4"
              onClick={() => onViewSkill?.(skill)}
            >
              {skill.name}
            </button>
            {skill.isGlobal && (
              <Badge
                variant="secondary"
                className="h-4 gap-1 px-1.5 text-[10px] font-normal text-primary"
                aria-label={t(lang, "globalSkills")}
              >
                <Globe size={9} />
                {t(lang, "globalSkills")}
              </Badge>
            )}
            <span className="rounded-md border border-border/60 bg-muted/40 px-1.5 py-0.5 font-code text-[10px] tabular-nums text-muted-foreground">
              ~{skill.estimatedTokens.toLocaleString()} {t(lang, "tokens")}
            </span>
          </div>
          {(skill.description || lang === "zh") && (
            <p className="mt-1 truncate pl-9 text-xs text-muted-foreground/85">
              {getSkillDescription(lang, skill.name, skill.description)}
            </p>
          )}
          {maxTokens > 0 && (
            <div className="mt-1.5 flex items-center gap-2 pl-9">
              <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-muted/50">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary/80 via-primary/60 to-warning/60 transition-all duration-500"
                  style={{ width: `${tokenPct}%` }}
                />
              </div>
              <span className="font-code text-[9px] tabular-nums text-muted-foreground/70">
                {tokenPct}%
              </span>
            </div>
          )}
        </div>
        <div className="ml-2 flex shrink-0 items-center gap-1.5">
          {showCategorySelect && (
            <select
              className="h-6 rounded-lg border border-border/70 bg-background/60 px-1.5 font-code text-[11px] text-muted-foreground outline-none transition-colors hover:border-primary/40 focus-visible:border-primary/50 focus-visible:ring-2 focus-visible:ring-primary/20"
              value={skill.categoryId}
              onChange={(e) => onAssign(skill.name, e.target.value)}
              aria-label={t(lang, "moveToCategory")}
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          )}
          {onToggleGlobal && (
            <Button
              size="sm"
              variant={skill.isGlobal ? "default" : "outline"}
              className="h-6 px-2 text-[11px] gap-1"
              onClick={() => onToggleGlobal(skill.name, !skill.isGlobal)}
            >
              <Globe size={10} />
              {skill.isGlobal ? t(lang, "removeFromGlobal") : t(lang, "addToGlobal")}
            </Button>
          )}
          {!skill.enabled && onDelete && (
            <Button
              size="sm"
              variant="ghost"
              className="size-6 p-0 text-muted-foreground hover:text-destructive"
              onClick={() => onDelete(skill.name)}
              aria-label={t(lang, "deleteSkill")}
            >
              <Trash2 size={12} />
            </Button>
          )}
          <Switch
            checked={skill.enabled}
            onCheckedChange={(checked) => onToggle(skill.name, checked)}
            aria-label={skill.name}
          />
        </div>
      </CardContent>
    </Card>
  );
});
