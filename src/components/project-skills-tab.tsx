"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Plus,
  Trash2,
  FolderOpen,
  FolderInput,
  Pencil,
  Layers,
} from "lucide-react";
import { type SkillInfo, type CategoryItem, type ProjectSkillScheme, type Lang } from "@/lib/types";
import { t, tf } from "@/lib/i18n";
import { SchemeEditorDialog } from "@/components/scheme-editor-dialog";
import { ApplySchemeDialog } from "@/components/apply-scheme-dialog";
import { Skeleton } from "@/components/ui/skeleton";

interface ProjectSkillsTabProps {
  lang: Lang;
  agentId: string;
  onDataChange?: () => void;
}

export function ProjectSkillsTab({ lang, agentId, onDataChange }: ProjectSkillsTabProps) {
  const [schemes, setSchemes] = useState<ProjectSkillScheme[]>([]);
  const [globalSkills, setGlobalSkills] = useState<SkillInfo[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingScheme, setEditingScheme] = useState<ProjectSkillScheme | null>(null);
  const [applyDialogOpen, setApplyDialogOpen] = useState(false);
  const [applyingScheme, setApplyingScheme] = useState<ProjectSkillScheme | null>(null);
  const [editorKey, setEditorKey] = useState(0);

  const fetchData = useCallback(async () => {
    try {
      const [schemesRes, skillsRes, categoriesRes] = await Promise.all([
        fetch(`/api/project-skills?agent=${agentId}`),
        fetch(`/api/skills?agent=${agentId}`),
        fetch(`/api/categories?agent=${agentId}`),
      ]);
      if (!schemesRes.ok || !skillsRes.ok || !categoriesRes.ok) throw new Error("Failed to fetch data");
      const schemesData = await schemesRes.json();
      const skillsData = await skillsRes.json();
      const categoriesData = await categoriesRes.json();
      setSchemes(schemesData);
      setGlobalSkills(skillsData);
      setCategories(
        [...categoriesData.categories].sort((a: CategoryItem, b: CategoryItem) => a.order - b.order)
      );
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

  async function handleSaveScheme(scheme: ProjectSkillScheme) {
    const isEdit = !!editingScheme;
    if (isEdit) {
      await fetch("/api/project-skills", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: scheme.name, description: scheme.description, skills: scheme.skills, agent: agentId }),
      });
      toast.success(tf(lang, "toastSchemeUpdated", scheme.name));
    } else {
      await fetch("/api/project-skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...scheme, agent: agentId }),
      });
      toast.success(tf(lang, "toastSchemeCreated", scheme.name, scheme.skills.length));
    }
    setEditorOpen(false);
    setEditingScheme(null);
    await fetchData();
    onDataChange?.();
  }

  async function handleDeleteScheme(name: string) {
    await fetch("/api/project-skills", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, agent: agentId }),
    });
    setSchemes((prev) => prev.filter((s) => s.name !== name));
    toast.success(tf(lang, "toastSchemeDeleted", name));
    onDataChange?.();
  }

  async function handleApplyScheme(
    name: string,
    targetPath: string,
    targetAgentId: string
  ): Promise<{ copied: string[]; skipped: string[]; targetPath: string; targetSkillsDir: string } | null> {
    try {
      const res = await fetch("/api/project-skills", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, targetPath, targetAgentId, agent: agentId }),
      });
      if (!res.ok) {
        const err = await res.json();
        toast.error(tf(lang, "toastSchemeApplyFailed", name, err.error || "Unknown error"));
        return null;
      }
      const result = await res.json();
      toast.success(tf(lang, "toastSchemeApplied", name, result.copied.length, result.targetSkillsDir));
      await fetchData();
      return result;
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      toast.error(tf(lang, "toastSchemeApplyFailed", name, msg));
      return null;
    }
  }

  function openEditor(scheme?: ProjectSkillScheme) {
    setEditingScheme(scheme || null);
    setEditorKey((k) => k + 1);
    setEditorOpen(true);
  }

  function openApplyDialog(scheme: ProjectSkillScheme) {
    setApplyingScheme(scheme);
    setApplyDialogOpen(true);
  }

  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="animate-fade-up space-y-3 rounded-2xl border border-border/60 bg-card/50 p-4 shadow-elevation"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className="flex items-center gap-2">
              <Skeleton className="size-8 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-32" />
                <Skeleton className="h-2.5 w-56" />
              </div>
            </div>
            <Skeleton className="h-7 w-full" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-xl border border-primary/25 bg-gradient-to-br from-primary/25 to-primary/5 text-primary shadow-[0_0_16px_-4px_color-mix(in_oklab,var(--primary)_45%,transparent)]">
            <Layers size={14} />
          </span>
          <span className="display text-base font-semibold tracking-tight">{t(lang, "schemes")}</span>
          <span className="font-code text-xs font-normal text-muted-foreground tabular-nums">
            {schemes.length}
          </span>
        </h2>
        <Button size="sm" variant="outline" onClick={() => openEditor()} className="hover:-translate-y-px">
          <Plus size={14} className="mr-1" />
          {t(lang, "createScheme")}
        </Button>
      </div>

      {/* Scheme cards list */}
      <div className="space-y-3">
        {schemes.map((scheme) => (
          <Card key={scheme.name} className="group relative overflow-hidden bg-card/90">
            <span
              aria-hidden
              className="absolute left-0 top-0 h-full w-[3px] bg-gradient-to-b from-primary via-primary/60 to-primary/10 opacity-0 shadow-[0_0_12px_color-mix(in_oklab,var(--primary)_40%,transparent)] transition-opacity duration-300 group-hover:opacity-100"
            />
            <span aria-hidden className="sheen pointer-events-none absolute inset-0" />
            <CardHeader className="relative pb-2 pl-4">
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-gradient-to-br from-primary/25 to-primary/5 text-primary shadow-[0_0_14px_-5px_color-mix(in_oklab,var(--primary)_45%,transparent)]">
                  <Layers size={14} />
                </span>
                <div className="min-w-0 flex-1">
                  <CardTitle className="display text-base">{scheme.name}</CardTitle>
                </div>
                <span className="rounded-md border border-border/60 bg-muted/40 px-1.5 py-0.5 font-code text-[11px] tabular-nums text-muted-foreground">
                  {tf(lang, "skill", scheme.skills.length)}
                </span>
              </div>
              {scheme.description && (
                <CardDescription className="pl-10 text-xs">{scheme.description}</CardDescription>
              )}
              <div className="pl-10 text-[11px] text-muted-foreground/70">
                {lang === "zh" ? "更新于" : "Updated"}{" "}
                {new Date(scheme.updatedAt).toLocaleString()}
              </div>
            </CardHeader>
            <CardContent className="relative flex gap-2 pt-0 pl-4">
              <Button
                size="sm"
                variant="default"
                className="flex-1"
                onClick={() => openApplyDialog(scheme)}
              >
                <FolderInput size={12} className="mr-1" />
                {t(lang, "applyToProject")}
              </Button>
              <Button size="sm" variant="outline" onClick={() => openEditor(scheme)} aria-label={lang === "zh" ? "编辑" : "Edit"}>
                <Pencil size={12} />
              </Button>
              <Button size="sm" variant="outline" className="text-muted-foreground hover:text-destructive" onClick={() => handleDeleteScheme(scheme.name)} aria-label={lang === "zh" ? "删除" : "Delete"}>
                <Trash2 size={12} />
              </Button>
            </CardContent>
          </Card>
        ))}
        {schemes.length === 0 && (
          <div className="col-span-full flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border/80 bg-muted/20 py-14 text-sm text-muted-foreground">
            <span className="flex size-12 items-center justify-center rounded-2xl border border-border/70 bg-background/50">
              <FolderOpen size={22} className="opacity-60" />
            </span>
            {t(lang, "noSchemes")}
          </div>
        )}
      </div>

      {/* Scheme Editor Dialog */}
      <SchemeEditorDialog
        key={editorKey}
        open={editorOpen}
        onOpenChange={setEditorOpen}
        initialScheme={editingScheme}
        skills={globalSkills}
        categories={categories}
        lang={lang}
        onSave={handleSaveScheme}
      />

      {/* Apply Scheme Dialog */}
      <ApplySchemeDialog
        open={applyDialogOpen}
        onOpenChange={setApplyDialogOpen}
        scheme={applyingScheme}
        skills={globalSkills}
        lang={lang}
        onApply={handleApplyScheme}
      />
    </div>
  );
}
