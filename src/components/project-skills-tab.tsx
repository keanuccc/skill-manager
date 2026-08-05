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
  onDataChange?: () => void;
}

export function ProjectSkillsTab({ lang, onDataChange }: ProjectSkillsTabProps) {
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
        fetch("/api/project-skills"),
        fetch("/api/skills"),
        fetch("/api/categories"),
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
  }, [lang]);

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
        body: JSON.stringify({ name: scheme.name, description: scheme.description, skills: scheme.skills }),
      });
      toast.success(tf(lang, "toastSchemeUpdated", scheme.name));
    } else {
      await fetch("/api/project-skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(scheme),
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
      body: JSON.stringify({ name }),
    });
    setSchemes((prev) => prev.filter((s) => s.name !== name));
    toast.success(tf(lang, "toastSchemeDeleted", name));
    onDataChange?.();
  }

  async function handleApplyScheme(
    name: string,
    targetPath: string
  ): Promise<{ copied: string[]; skipped: string[]; targetPath: string } | null> {
    try {
      const res = await fetch("/api/project-skills", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, targetPath }),
      });
      if (!res.ok) {
        const err = await res.json();
        toast.error(tf(lang, "toastSchemeApplyFailed", name, err.error || "Unknown error"));
        return null;
      }
      const result = await res.json();
      toast.success(tf(lang, "toastSchemeApplied", name, result.copied.length, result.targetPath));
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
          <div key={i} className="rounded-lg border p-4 space-y-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-3 w-16" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Layers size={18} />
          {t(lang, "schemes")}
        </h2>
        <Button size="sm" variant="outline" onClick={() => openEditor()}>
          <Plus size={14} className="mr-1" />
          {t(lang, "createScheme")}
        </Button>
      </div>

      {/* Scheme cards list */}
      <div className="space-y-3">
        {schemes.map((scheme) => (
          <Card key={scheme.name} className="transition-all hover:shadow-md">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{scheme.name}</CardTitle>
              {scheme.description && (
                <CardDescription className="text-xs">{scheme.description}</CardDescription>
              )}
              <div className="text-xs text-muted-foreground mt-1">
                {tf(lang, "skill", scheme.skills.length)}
              </div>
            </CardHeader>
            <CardContent className="pt-0 flex gap-2">
              <Button size="sm" variant="default" className="flex-1" onClick={() => openApplyDialog(scheme)}>
                <FolderInput size={12} className="mr-1" />
                {t(lang, "applyToProject")}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => openEditor(scheme)} aria-label={lang === "zh" ? "编辑" : "Edit"}>
                <Pencil size={12} />
              </Button>
              <Button size="sm" variant="ghost" onClick={() => handleDeleteScheme(scheme.name)} aria-label={lang === "zh" ? "删除" : "Delete"}>
                <Trash2 size={12} />
              </Button>
            </CardContent>
          </Card>
        ))}
        {schemes.length === 0 && (
          <div className="col-span-full text-center py-8 text-muted-foreground text-sm">
            <FolderOpen size={32} className="mx-auto mb-2 opacity-50" />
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
        lang={lang}
        onApply={handleApplyScheme}
      />
    </div>
  );
}
