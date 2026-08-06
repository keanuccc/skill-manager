"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import {
  Globe,
  Cpu,
  CheckCircle2,
  CircleDashed,
} from "lucide-react";
import { type SkillInfo, type Lang } from "@/lib/types";
import { t, tf, getSkillDescription } from "@/lib/i18n";
import { SkillContentDialog } from "@/components/skill-content-dialog";
import { Skeleton } from "@/components/ui/skeleton";

interface GlobalSkillsTabProps {
  lang: Lang;
  agentId: string;
  onDataChange?: () => void;
}

export function GlobalSkillsTab({ lang, agentId, onDataChange }: GlobalSkillsTabProps) {
  const [skills, setSkills] = useState<SkillInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [contentDialogOpen, setContentDialogOpen] = useState(false);
  const [viewingSkill, setViewingSkill] = useState<SkillInfo | null>(null);
  const [contentDialogKey, setContentDialogKey] = useState(0);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch(`/api/skills?agent=${agentId}`);
      if (!res.ok) throw new Error(await res.text());
      const data: SkillInfo[] = await res.json();
      setSkills(data);
    } catch {
      toast.error(t(lang, "loadFailed"));
    } finally {
      setLoading(false);
    }
  }, [lang, agentId]);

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
      body: JSON.stringify({ name, agent: agentId, action: isGlobal ? "markGlobal" : "unmarkGlobal" }),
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
      <div className="space-y-3">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="animate-fade-up flex items-center gap-3 rounded-2xl border border-border/60 bg-card/50 p-3.5 shadow-elevation"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <Skeleton className="size-8 rounded-xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3.5 w-32" />
              <Skeleton className="h-2.5 w-56" />
            </div>
            <Skeleton className="h-5 w-9 rounded-full" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="flex items-center gap-2">
        <div className="animate-fade-up flex items-center gap-2.5 rounded-xl border border-border/70 bg-card/60 py-1.5 pl-1.5 pr-3 shadow-elevation backdrop-blur-sm">
          <span className="flex size-6 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
            <Globe size={12} />
          </span>
          <span className="text-xs text-muted-foreground">{t(lang, "globalSkillCount")}</span>
          <span className="font-code text-xs font-semibold tabular-nums">{globalSkills.length}</span>
        </div>
        {globalSkills.length > 0 && (
          <div
            className="animate-fade-up flex items-center gap-2.5 rounded-xl border border-border/70 bg-card/60 py-1.5 pl-1.5 pr-3 shadow-elevation backdrop-blur-sm"
            style={{ animationDelay: "60ms" }}
          >
            <span className="flex size-6 items-center justify-center rounded-lg border border-border/70 bg-muted/40 text-muted-foreground">
              <Cpu size={12} />
            </span>
            <span className="text-xs text-muted-foreground">{t(lang, "tokens")}</span>
            <span className="font-code text-xs font-semibold tabular-nums">
              ~{totalTokens.toLocaleString()}
            </span>
          </div>
        )}
      </div>

      {/* Global skills list */}
      {globalSkills.length > 0 && (
        <div>
          <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold tracking-tight">
            <span className="flex size-6 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary shadow-[0_0_12px_-4px_color-mix(in_oklab,var(--primary)_45%,transparent)]">
              <CheckCircle2 size={12} />
            </span>
            {t(lang, "globalSkillsActive")}
            <span className="font-code text-[11px] font-normal text-muted-foreground tabular-nums">
              {globalSkills.length}
            </span>
          </h3>
          <div className="grid gap-2">
            {globalSkills.map((skill) => (
              <Card key={skill.name} className="relative overflow-hidden bg-card/90">
                <span
                  aria-hidden
                  className="absolute left-0 top-0 h-full w-[3px] bg-gradient-to-b from-primary via-primary/70 to-primary/20 shadow-[0_0_12px_color-mix(in_oklab,var(--primary)_45%,transparent)]"
                />
                <span aria-hidden className="sheen pointer-events-none absolute inset-0" />
                <CardContent className="flex items-center justify-between gap-2 py-3 pl-4 pr-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-gradient-to-br from-primary/25 to-primary/5 font-code text-[11px] font-semibold text-primary">
                        {skill.name.charAt(0).toUpperCase()}
                      </span>
                      <span
                        className="cursor-pointer text-sm font-semibold tracking-tight transition-colors hover:text-primary hover:underline underline-offset-4"
                        onClick={() => openSkillContent(skill)}
                      >
                        {skill.name}
                      </span>
                      <span className="rounded-md border border-border/60 bg-muted/40 px-1.5 py-0.5 font-code text-[10px] tabular-nums text-muted-foreground">
                        ~{skill.estimatedTokens.toLocaleString()} {t(lang, "tokens")}
                      </span>
                    </div>
                    {(skill.description || lang === "zh") && (
                      <p className="mt-1 truncate pl-9 text-xs text-muted-foreground">
                        {getSkillDescription(lang, skill.name, skill.description)}
                      </p>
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
          <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold tracking-tight">
            <span className="flex size-6 items-center justify-center rounded-lg border border-border/70 bg-muted/40 text-muted-foreground">
              <CircleDashed size={12} />
            </span>
            {t(lang, "availableSkills")}
            <span className="font-code text-[11px] font-normal text-muted-foreground tabular-nums">
              {nonGlobalSkills.length}
            </span>
          </h3>
          <div className="grid gap-2">
            {nonGlobalSkills.map((skill) => (
              <Card key={skill.name} className="opacity-70 saturate-[0.7] transition-all duration-300 hover:opacity-100 hover:saturate-100">
                <CardContent className="flex items-center justify-between gap-2 py-3 px-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-muted/40 font-code text-[11px] font-semibold text-muted-foreground">
                        {skill.name.charAt(0).toUpperCase()}
                      </span>
                      <span
                        className="cursor-pointer text-sm font-semibold tracking-tight transition-colors hover:text-primary hover:underline underline-offset-4"
                        onClick={() => openSkillContent(skill)}
                      >
                        {skill.name}
                      </span>
                      <span className="rounded-md border border-border/60 bg-muted/40 px-1.5 py-0.5 font-code text-[10px] tabular-nums text-muted-foreground">
                        ~{skill.estimatedTokens.toLocaleString()} {t(lang, "tokens")}
                      </span>
                    </div>
                    {(skill.description || lang === "zh") && (
                      <p className="mt-1 truncate pl-9 text-xs text-muted-foreground">
                        {getSkillDescription(lang, skill.name, skill.description)}
                      </p>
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
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border/80 bg-muted/20 py-14 text-sm text-muted-foreground">
          <span className="flex size-12 items-center justify-center rounded-2xl border border-border/70 bg-background/50 shadow-elevation">
            <Globe size={22} className="opacity-60" />
          </span>
          {t(lang, "noGlobalSkills")}
        </div>
      )}

      <SkillContentDialog
        key={contentDialogKey}
        open={contentDialogOpen}
        onOpenChange={setContentDialogOpen}
        skill={viewingSkill}
        agentId={agentId}
        lang={lang}
      />
    </div>
  );
}
