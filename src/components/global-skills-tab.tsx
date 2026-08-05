"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Globe,
  Cpu,
} from "lucide-react";
import { type SkillInfo, type Lang } from "@/lib/types";
import { t, tf, getSkillDescription } from "@/lib/i18n";
import { SkillContentDialog } from "@/components/skill-content-dialog";

interface GlobalSkillsTabProps {
  lang: Lang;
  onDataChange?: () => void;
}

export function GlobalSkillsTab({ lang, onDataChange }: GlobalSkillsTabProps) {
  const [skills, setSkills] = useState<SkillInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [contentDialogOpen, setContentDialogOpen] = useState(false);
  const [viewingSkill, setViewingSkill] = useState<SkillInfo | null>(null);
  const [contentDialogKey, setContentDialogKey] = useState(0);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch("/api/skills");
      if (!res.ok) throw new Error(await res.text());
      const data: SkillInfo[] = await res.json();
      setSkills(data);
    } catch {
      toast.error(t(lang, "loadFailed"));
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => {
    const id = setTimeout(() => {
      void fetchData();
    }, 0);
    return () => clearTimeout(id);
  }, [fetchData]);

  async function toggleGlobal(name: string, isGlobal: boolean) {
    await fetch("/api/skills", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, action: isGlobal ? "markGlobal" : "unmarkGlobal" }),
    });
    setSkills((prev) => prev.map((s) => (s.name === name ? { ...s, isGlobal } : s)));
    toast.success(isGlobal ? tf(lang, "toastMarkedGlobal", name) : tf(lang, "toastUnmarkedGlobal", name));
    onDataChange?.();
  }

  function openSkillContent(skill: SkillInfo) {
    setViewingSkill(skill);
    setContentDialogKey((k) => k + 1);
    setContentDialogOpen(true);
  }

  const globalSkills = skills.filter((s) => s.isGlobal);
  const nonGlobalSkills = skills.filter((s) => !s.isGlobal);
  const totalTokens = globalSkills.reduce((sum, s) => sum + s.estimatedTokens, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-muted-foreground flex items-center gap-2">
          <Cpu className="animate-spin" size={20} />
          {t(lang, "loadingSkills")}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <Badge variant="outline" className="py-1 px-3">
          <Globe size={14} className="mr-1.5" />
          {globalSkills.length} {t(lang, "globalSkillCount")}
        </Badge>
        {globalSkills.length > 0 && (
          <Badge variant="outline" className="py-1 px-3">
            ~{totalTokens.toLocaleString()} {t(lang, "tokens")}
          </Badge>
        )}
      </div>

      {/* Global skills list */}
      {globalSkills.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-muted-foreground mb-2">{t(lang, "globalSkillsActive")}</h3>
          <div className="grid gap-2">
            {globalSkills.map((skill) => (
              <Card key={skill.name}>
                <CardContent className="py-3 px-4 flex items-center justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Globe size={14} className="text-primary shrink-0" />
                      <span
                        className="font-medium text-sm cursor-pointer hover:underline underline-offset-2"
                        onClick={() => openSkillContent(skill)}
                      >
                        {skill.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        ~{skill.estimatedTokens.toLocaleString()} {t(lang, "tokens")}
                      </span>
                    </div>
                    {(skill.description || lang === "zh") && (
                      <p className="text-xs text-muted-foreground mt-0.5 ml-6 truncate">{getSkillDescription(lang, skill.name, skill.description)}</p>
                    )}
                  </div>
                  <Switch
                    checked={skill.isGlobal}
                    onCheckedChange={(checked) => toggleGlobal(skill.name, checked)}
                  />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Available skills to add */}
      {nonGlobalSkills.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-muted-foreground mb-2">{t(lang, "availableSkills")}</h3>
          <div className="grid gap-2">
            {nonGlobalSkills.map((skill) => (
              <Card key={skill.name} className="opacity-70">
                <CardContent className="py-3 px-4 flex items-center justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="font-medium text-sm cursor-pointer hover:underline underline-offset-2"
                        onClick={() => openSkillContent(skill)}
                      >
                        {skill.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        ~{skill.estimatedTokens.toLocaleString()} {t(lang, "tokens")}
                      </span>
                    </div>
                    {(skill.description || lang === "zh") && (
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">{getSkillDescription(lang, skill.name, skill.description)}</p>
                    )}
                  </div>
                  <Switch
                    checked={false}
                    onCheckedChange={(checked) => toggleGlobal(skill.name, checked)}
                  />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {skills.length === 0 && (
        <div className="text-center py-12 text-muted-foreground text-sm">
          <Globe size={32} className="mx-auto mb-2 opacity-50" />
          {t(lang, "noGlobalSkills")}
        </div>
      )}

      <SkillContentDialog
        key={contentDialogKey}
        open={contentDialogOpen}
        onOpenChange={setContentDialogOpen}
        skill={viewingSkill}
        lang={lang}
      />
    </div>
  );
}
