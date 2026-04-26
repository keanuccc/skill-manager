"use client";

import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Globe } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { type SkillInfo, type CategoryItem, type Profile, type Lang } from "@/lib/types";
import { t } from "@/lib/i18n";

interface SkillCardDraggableProps {
  skill: SkillInfo;
  categories: CategoryItem[];
  profiles: Profile[];
  lang: Lang;
  onToggle: (name: string, enabled: boolean) => void;
  onAssign: (skillName: string, categoryId: string) => void;
  onApplyProfile: (name: string) => void;
  onToggleGlobal?: (name: string, isGlobal: boolean) => void;
  showCategorySelect?: boolean;
}

export function SkillCardDraggable({
  skill,
  categories,
  profiles,
  lang,
  onToggle,
  onAssign,
  onApplyProfile,
  onToggleGlobal,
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
        <div
          className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground shrink-0"
          {...listeners}
          {...attributes}
        >
          <GripVertical size={16} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-sm">{skill.name}</span>
            <span className="text-xs text-muted-foreground">
              ~{skill.estimatedTokens.toLocaleString()} {lang === "zh" ? "tokens" : "tokens"}
            </span>
          </div>
          {skill.description && (
            <p className="text-xs text-muted-foreground mt-0.5 truncate">{skill.description}</p>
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
          {profiles
            .filter(
              (p) =>
                p.skills.includes(skill.name) ||
                p.skills.includes("*") ||
                p.skills.some((ps) => ps.endsWith("*") && skill.name.startsWith(ps.slice(0, -1)))
            )
            .map((p) => (
              <Badge
                key={p.name}
                variant="outline"
                className="text-xs cursor-pointer hover:bg-accent"
                onClick={() => onApplyProfile(p.name)}
              >
                {p.name}
              </Badge>
            ))}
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
          <Switch
            checked={skill.enabled}
            onCheckedChange={(checked) => onToggle(skill.name, checked)}
          />
        </div>
      </CardContent>
    </Card>
  );
}
