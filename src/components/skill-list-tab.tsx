"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  Power,
  PowerOff,
  Cpu,
  Settings2,
  GripVertical,
  Download,
  Search,
} from "lucide-react";
import { type SkillInfo, type CategoryItem, type CategoriesConfig, type Lang } from "@/lib/types";
import { t, tf } from "@/lib/i18n";
import { CategorySection } from "@/components/category-section";
import { SkillCardDraggable } from "@/components/skill-card-draggable";
import { CategoryManagerDialog } from "@/components/category-manager-dialog";
import { SkillContentDialog } from "@/components/skill-content-dialog";
import { ImportSkillDialog } from "@/components/import-skill-dialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { StatsOverview } from "@/components/stats-overview";

interface SkillListTabProps {
  lang: Lang;
  onDataChange?: () => void;
}

export function SkillListTab({ lang, onDataChange }: SkillListTabProps) {
  const [skills, setSkills] = useState<SkillInfo[]>([]);
  const [categoriesConfig, setCategoriesConfig] = useState<CategoriesConfig>({ categories: [], assignments: {}, globalSkills: [] });
  const [loading, setLoading] = useState(true);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [collapsedCategories, setCollapsedCategories] = useState<Set<string>>(new Set());
  const [activeSkill, setActiveSkill] = useState<SkillInfo | null>(null);
  const [renameDialogOpen, setRenameDialogOpen] = useState(false);
  const [renamingCategory, setRenamingCategory] = useState<CategoryItem | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [contentDialogOpen, setContentDialogOpen] = useState(false);
  const [viewingSkill, setViewingSkill] = useState<SkillInfo | null>(null);
  const [contentDialogKey, setContentDialogKey] = useState(0);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [skillToDelete, setSkillToDelete] = useState<string | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const fetchData = useCallback(async () => {
    try {
      const [skillsRes, categoriesRes] = await Promise.all([
        fetch("/api/skills"),
        fetch("/api/categories"),
      ]);
      if (!skillsRes.ok || !categoriesRes.ok) throw new Error("Failed to fetch data");
      const skillsData = await skillsRes.json();
      const categoriesData = await categoriesRes.json();
      setSkills(skillsData);
      setCategoriesConfig(categoriesData);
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

  const enabledSkills = skills.filter((s) => s.enabled);
  const disabledSkills = skills.filter((s) => !s.enabled);
  const sortedCategories = [...categoriesConfig.categories].sort((a, b) => a.order - b.order);

  const filteredSkills = useMemo(() => {
    if (!searchQuery.trim()) return skills;
    const q = searchQuery.trim().toLowerCase();
    return skills.filter((s) => s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q));
  }, [skills, searchQuery]);

  const skillsByCategory = useMemo(() => {
    const map = new Map<string, SkillInfo[]>();
    for (const s of filteredSkills) {
      const list = map.get(s.categoryId) || [];
      list.push(s);
      map.set(s.categoryId, list);
    }
    return map;
  }, [filteredSkills]);

  async function batchToggle(list: SkillInfo[], enabled: boolean) {
    const names = list.map((s) => s.name);
    try {
      const res = await fetch("/api/skills", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ names, enabled }),
      });
      if (!res.ok) throw new Error("Batch toggle failed");
    } catch {
      // fallback to individual toggles
      await Promise.all(list.map((s) => toggleSkill(s.name, enabled)));
      return;
    }
    setSkills((prev) => prev.map((s) => (names.includes(s.name) ? { ...s, enabled } : s)));
    toast.success(enabled ? t(lang, "enableAll") : t(lang, "disableAll"));
    onDataChange?.();
  }

  async function toggleSkill(name: string, enabled: boolean) {
    await fetch("/api/skills", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, enabled }),
    });
    setSkills((prev) => prev.map((s) => (s.name === name ? { ...s, enabled } : s)));
    toast.success(enabled ? tf(lang, "toastEnabled", name) : tf(lang, "toastDisabled", name));
    onDataChange?.();
  }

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

  function requestDeleteSkill(name: string) {
    setSkillToDelete(name);
    setConfirmDeleteOpen(true);
  }

  async function handleDeleteSkill() {
    if (!skillToDelete) return;
    const res = await fetch("/api/skills", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: skillToDelete, action: "delete" }),
    });
    if (!res.ok) {
      toast.error(t(lang, "loadFailed"));
      return;
    }
    setSkills((prev) => prev.filter((s) => s.name !== skillToDelete));
    toast.success(tf(lang, "toastDeleted", skillToDelete));
    setSkillToDelete(null);
    onDataChange?.();
  }

  async function assignSkillToCategory(skillName: string, categoryId: string) {
    const currentCat = categoriesConfig.assignments[skillName] || "other";
    if (categoryId === currentCat) return;
    setCategoriesConfig((prev) => ({
      ...prev,
      assignments: { ...prev.assignments, [skillName]: categoryId },
    }));
    setSkills((prev) => prev.map((s) => (s.name === skillName ? { ...s, categoryId } : s)));
    const catName = categoriesConfig.categories.find((c) => c.id === categoryId)?.name || categoryId;
    await fetch("/api/categories/assign", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skillName, categoryId }),
    });
    toast.success(tf(lang, "toastMoved", skillName, catName));
  }

  async function createCategory(name: string) {
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    const item = await res.json();
    setCategoriesConfig((prev) => ({
      ...prev,
      categories: [...prev.categories, item],
    }));
    toast.success(tf(lang, "toastCategoryCreated", name));
  }

  async function renameCategory(id: string, name: string) {
    await fetch("/api/categories", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, name }),
    });
    setCategoriesConfig((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => (c.id === id ? { ...c, name } : c)),
    }));
    toast.success(tf(lang, "toastCategoryRenamed", name));
  }

  async function deleteCategory(id: string) {
    const catName = categoriesConfig.categories.find((c) => c.id === id)?.name || id;
    await fetch("/api/categories", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete", id }),
    });
    setCategoriesConfig((prev) => {
      const newAssignments = { ...prev.assignments };
      for (const key of Object.keys(newAssignments)) {
        if (newAssignments[key] === id) newAssignments[key] = "other";
      }
      return {
        categories: prev.categories.filter((c) => c.id !== id),
        assignments: newAssignments,
        globalSkills: prev.globalSkills,
      };
    });
    setSkills((prev) => prev.map((s) => (s.categoryId === id ? { ...s, categoryId: "other" } : s)));
    toast.success(tf(lang, "toastCategoryDeleted", catName));
  }

  async function reorderCategories(orderedIds: string[]) {
    await fetch("/api/categories", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds }),
    });
    setCategoriesConfig((prev) => {
      const newCategories = orderedIds.map((id, idx) => {
        const cat = prev.categories.find((c) => c.id === id);
        return cat ? { ...cat, order: idx } : cat!;
      }).filter(Boolean);
      return { ...prev, categories: newCategories };
    });
  }

  function toggleCollapse(categoryId: string) {
    setCollapsedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(categoryId)) next.delete(categoryId);
      else next.add(categoryId);
      return next;
    });
  }

  function openRenameDialog(category: CategoryItem) {
    setRenamingCategory(category);
    setRenameValue(category.name);
    setRenameDialogOpen(true);
  }

  function handleRenameSubmit() {
    if (renamingCategory && renameValue.trim()) {
      renameCategory(renamingCategory.id, renameValue.trim());
    }
    setRenameDialogOpen(false);
    setRenamingCategory(null);
  }

  function handleDragStart(event: DragStartEvent) {
    const name = event.active.id as string;
    const skill = skills.find((s) => s.name === name);
    setActiveSkill(skill || null);
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveSkill(null);
    const { active, over } = event;
    if (!over) return;
    const skillName = active.id as string;
    const targetCategoryId = over.id as string;
    assignSkillToCategory(skillName, targetCategoryId);
  }

  function skillsInCategory(catId: string) {
    return skillsByCategory.get(catId) || [];
  }

  function openSkillContent(skill: SkillInfo) {
    setViewingSkill(skill);
    setContentDialogKey((k) => k + 1);
    setContentDialogOpen(true);
  }

  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center gap-3 p-3 rounded-lg border">
            <Skeleton className="h-4 w-4" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-20 ml-auto" />
            <Skeleton className="h-4 w-8" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Skills */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Cpu size={18} />
            {t(lang, "skills")}
          </h2>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t(lang, "searchSkills")}
                className="pl-8 h-8 w-48 text-sm"
              />
            </div>
            <Button size="sm" variant="outline" onClick={() => setImportDialogOpen(true)}>
              <Download size={14} className="mr-1" />
              {t(lang, "importSkill")}
            </Button>
            <Button size="sm" variant="outline" onClick={() => setCategoryDialogOpen(true)}>
              <Settings2 size={14} className="mr-1" />
              {t(lang, "manageCategories")}
            </Button>
          </div>
        </div>

        <Tabs defaultValue="all">
          <TabsList className="mb-4 flex-wrap h-auto gap-1">
            <TabsTrigger value="all">{tf(lang, "all", skills.length)}</TabsTrigger>
            <TabsTrigger value="enabled">{tf(lang, "enabled", enabledSkills.length)}</TabsTrigger>
            <TabsTrigger value="disabled">{tf(lang, "disabled", disabledSkills.length)}</TabsTrigger>
            {sortedCategories.map((cat) => (
              <TabsTrigger key={cat.id} value={cat.id}>
                {cat.name} ({skillsInCategory(cat.id).length})
              </TabsTrigger>
            ))}
          </TabsList>

          {/* All tab: grouped by category with DnD */}
          <TabsContent value="all">
            <StatsOverview skills={filteredSkills} categoriesConfig={categoriesConfig} lang={lang} />
            <div className="flex items-center gap-2 mb-3 mt-4">
              <Button
                variant="outline"
                size="sm"
                disabled={disabledSkills.length === 0}
                onClick={() => batchToggle(disabledSkills, true)}
              >
                <Power size={14} className="mr-1" />
                {t(lang, "enableAll")}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={enabledSkills.length === 0}
                onClick={() => batchToggle(enabledSkills, false)}
              >
                <PowerOff size={14} className="mr-1" />
                {t(lang, "disableAll")}
              </Button>
            </div>

            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
            >
              <div className="space-y-4">
                {sortedCategories.map((cat) => {
                  const catSkills = skillsInCategory(cat.id);
                  const catDisabled = catSkills.filter((s) => !s.enabled);
                  const catEnabled = catSkills.filter((s) => s.enabled);
                  return (
                    <CategorySection
                      key={cat.id}
                      category={cat}
                      skills={catSkills}
                      collapsed={collapsedCategories.has(cat.id)}
                      onToggleCollapse={() => toggleCollapse(cat.id)}
                      onRename={() => openRenameDialog(cat)}
                      onDelete={() => deleteCategory(cat.id)}
                      isDefault={cat.id === "other"}
                      lang={lang}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs"
                          disabled={catDisabled.length === 0}
                          onClick={() => batchToggle(catDisabled, true)}
                        >
                          <Power size={12} className="mr-1" />
                          {t(lang, "enableAll")}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs"
                          disabled={catEnabled.length === 0}
                          onClick={() => batchToggle(catEnabled, false)}
                        >
                          <PowerOff size={12} className="mr-1" />
                          {t(lang, "disableAll")}
                        </Button>
                      </div>
                      {catSkills.map((skill) => (
                        <SkillCardDraggable
                          key={skill.name}
                          skill={skill}
                          categories={sortedCategories}
                          lang={lang}
                          onToggle={toggleSkill}
                          onAssign={assignSkillToCategory}
                          onToggleGlobal={toggleGlobal}
                          onViewSkill={openSkillContent}
                          onDelete={requestDeleteSkill}
                        />
                      ))}
                    </CategorySection>
                  );
                })}
              </div>
              <DragOverlay>
                {activeSkill ? (
                  <Card className="shadow-lg w-80">
                    <CardContent className="py-3 px-4 flex items-center gap-2">
                      <GripVertical size={16} className="text-muted-foreground" />
                      <span className="font-medium text-sm">{activeSkill.name}</span>
                      <span className="text-xs text-muted-foreground">
                        ~{activeSkill.estimatedTokens.toLocaleString()} {t(lang, "tokens")}
                      </span>
                    </CardContent>
                  </Card>
                ) : null}
              </DragOverlay>
            </DndContext>
          </TabsContent>

          {/* Enabled / Disabled tabs */}
          {["enabled", "disabled"].map((tab) => {
            const filtered = tab === "enabled" ? enabledSkills : disabledSkills;
            const tabDisabled = filtered.filter((s) => !s.enabled);
            const tabEnabled = filtered.filter((s) => s.enabled);
            return (
              <TabsContent key={tab} value={tab}>
                <div className="flex items-center gap-2 mb-3">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={tabDisabled.length === 0}
                    onClick={() => batchToggle(tabDisabled, true)}
                  >
                    <Power size={14} className="mr-1" />
                    {t(lang, "enableAll")}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={tabEnabled.length === 0}
                    onClick={() => batchToggle(tabEnabled, false)}
                  >
                    <PowerOff size={14} className="mr-1" />
                    {t(lang, "disableAll")}
                  </Button>
                </div>
                <div className="grid gap-2">
                  {filtered.map((skill) => (
                    <SkillCardDraggable
                      key={skill.name}
                      skill={skill}
                      categories={sortedCategories}
                      lang={lang}
                      onToggle={toggleSkill}
                      onAssign={assignSkillToCategory}
                      onToggleGlobal={toggleGlobal}
                      onViewSkill={openSkillContent}
                      onDelete={requestDeleteSkill}
                      showCategorySelect
                    />
                  ))}
                  {filtered.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground text-sm">
                      {t(lang, "noSkillsInView")}
                    </div>
                  )}
                </div>
              </TabsContent>
            );
          })}

          {/* Individual category tabs */}
          {sortedCategories.map((cat) => {
            const catSkills = skillsInCategory(cat.id);
            const catDisabled = catSkills.filter((s) => !s.enabled);
            const catEnabled = catSkills.filter((s) => s.enabled);
            return (
              <TabsContent key={cat.id} value={cat.id}>
                <div className="flex items-center gap-2 mb-3">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={catDisabled.length === 0}
                    onClick={() => batchToggle(catDisabled, true)}
                  >
                    <Power size={14} className="mr-1" />
                    {t(lang, "enableAll")}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={catEnabled.length === 0}
                    onClick={() => batchToggle(catEnabled, false)}
                  >
                    <PowerOff size={14} className="mr-1" />
                    {t(lang, "disableAll")}
                  </Button>
                </div>
                <div className="grid gap-2">
                  {catSkills.map((skill) => (
                    <SkillCardDraggable
                      key={skill.name}
                      skill={skill}
                      categories={sortedCategories}
                      lang={lang}
                      onToggle={toggleSkill}
                      onAssign={assignSkillToCategory}
                      onToggleGlobal={toggleGlobal}
                      onViewSkill={openSkillContent}
                      onDelete={requestDeleteSkill}
                      showCategorySelect
                    />
                  ))}
                  {catSkills.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground text-sm">
                      {t(lang, "noSkillsInView")}
                    </div>
                  )}
                </div>
              </TabsContent>
            );
          })}
        </Tabs>
      </div>

      {/* Category Manager Dialog */}
      <CategoryManagerDialog
        open={categoryDialogOpen}
        onOpenChange={setCategoryDialogOpen}
        categories={categoriesConfig.categories}
        lang={lang}
        onCreate={createCategory}
        onRename={renameCategory}
        onDelete={deleteCategory}
        onReorder={reorderCategories}
      />

      {/* Rename Category Dialog */}
      <Dialog open={renameDialogOpen} onOpenChange={setRenameDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t(lang, "renameCategory")}</DialogTitle>
            <DialogDescription>{t(lang, "renameCategoryDesc")}</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Input
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleRenameSubmit()}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button onClick={handleRenameSubmit} disabled={!renameValue.trim()}>
              {t(lang, "rename")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Skill Content Dialog */}
      <SkillContentDialog
        key={contentDialogKey}
        open={contentDialogOpen}
        onOpenChange={setContentDialogOpen}
        skill={viewingSkill}
        lang={lang}
      />

      {/* Import Skill Dialog */}
      <ImportSkillDialog
        open={importDialogOpen}
        onOpenChange={setImportDialogOpen}
        lang={lang}
        onImportComplete={() => { fetchData(); onDataChange?.(); }}
      />
      <ConfirmDialog
        open={confirmDeleteOpen}
        onOpenChange={setConfirmDeleteOpen}
        title={t(lang, "confirmDelete")}
        description={tf(lang, "confirmDeleteDesc", skillToDelete || "")}
        confirmLabel={t(lang, "deleteSkill")}
        cancelLabel={t(lang, "cancel")}
        onConfirm={handleDeleteSkill}
      />
    </div>
  );
}
