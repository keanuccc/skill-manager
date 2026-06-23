"use client";

import React from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Globe, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { type SkillInfo, type CategoryItem, type Lang } from "@/lib/types";
import { t, getSkillDescription } from "@/lib/i18n";
import { toast } from "sonner";

interface SkillCardDraggableProps {
  skill: SkillInfo;
  categories: CategoryItem[];
  lang: Lang;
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
  };

  return (
    <Card ref={setNodeRef} style={style} className={!skill.enabled ? "opacity-60" : ""}>
      <CardContent className="py-3 px-4 flex items-center justify-between gap-2">
        <button
          className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground shrink-0"
          {...listeners}
          {...attributes}
          aria-label={t(lang, "dragToReassign")}
        >
          <GripVertical size={16} />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              className="font-medium text-sm cursor-pointer hover:underline underline-offset-2 text-left"
              onClick={() => onViewSkill?.(skill)}
            >
              {skill.name}
            </button>
            <span className="text-xs text-muted-foreground">
              ~{skill.estimatedTokens.toLocaleString()} {t(lang, "tokens")}
            </span>
          </div>
          {(skill.description || lang === "zh") && (
            <p className="text-xs text-muted-foreground mt-0.5 truncate">
              {getSkillDescription(lang, skill.name, skill.description)}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 ml-2 shrink-0">
          {showCategorySelect && (
            <select
              className="text-xs border rounded px-1.5 py-0.5 bg-background"
              value={skill.categoryId}
              onChange={(e) => onAssign(skill.name, e.target.value)}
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
              className="h-6 px-2 text-xs gap-1"
              onClick={() => onToggleGlobal(skill.name, !skill.isGlobal)}
            >
              <Globe size={10} />
              {skill.isGlobal
                ? t(lang, "removeFromGlobal")
                : t(lang, "addToGlobal")
              }
            </Button>
          )}
          {!skill.enabled && onDelete && (
            <Button
              size="sm"
              variant="ghost"
              className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
              onClick={() => onDelete(skill.name)}
              aria-label={t(lang, "deleteSkill")}
            >
              <Trash2 size={12} />
            </Button>
          )}
          <Switch
            checked={skill.enabled}
            onCheckedChange={(checked) => onToggle(skill.name, checked)}
          />
        </div>
      </CardContent>
    </Card>
  );
});
