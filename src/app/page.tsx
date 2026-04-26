"use client";

import { useState, useEffect, useCallback } from "react";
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
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast, Toaster } from "sonner";
import {
  Power,
  PowerOff,
  Plus,
  Trash2,
  FolderOpen,
  Cpu,
  Tag,
  Layers,
  Check,
  Languages,
  Settings2,
  GripVertical,
} from "lucide-react";
import { type SkillInfo, type Profile, type CategoryItem, type CategoriesConfig, type Lang } from "@/lib/types";
import { t, tf } from "@/lib/i18n";
import { CategorySection } from "@/components/category-section";
import { SkillCardDraggable } from "@/components/skill-card-draggable";
import { CategoryManagerDialog } from "@/components/category-manager-dialog";

export type { SkillInfo, Profile, CategoryItem, CategoriesConfig, Lang };

export default function Home() {
  const [lang, setLang] = useState<Lang>(() => {
    if (typeof window === "undefined") return "en";
    return (localStorage.getItem("lang") as Lang) || (navigator.language.startsWith("zh") ? "zh" : "en");
  });
  const [skills, setSkills] = useState<SkillInfo[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [categoriesConfig, setCategoriesConfig] = useState<CategoriesConfig>({ categories: [], assignments: {} });
  const [activeProfile, setActiveProfile] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [newProfileName, setNewProfileName] = useState("");
  const [newProfileDialogOpen, setNewProfileDialogOpen] = useState(false);
  const [selectedSkillNames, setSelectedSkillNames] = useState<Set<string>>(new Set());
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [collapsedCategories, setCollapsedCategories] = useState<Set<string>>(new Set());
  const [activeSkill, setActiveSkill] = useState<SkillInfo | null>(null);
  const [renameDialogOpen, setRenameDialogOpen] = useState(false);
  const [renamingCategory, setRenamingCategory] = useState<CategoryItem | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  function toggleLang() {
    const next = lang === "en" ? "zh" : "en";
    setLang(next);
    localStorage.setItem("lang", next);
  }

  const fetchData = useCallback(async () => {
    const [skillsRes, profilesRes, categoriesRes] = await Promise.all([
      fetch("/api/skills"),
      fetch("/api/profiles"),
      fetch("/api/categories"),
    ]);
    const skillsData = await skillsRes.json();
    const profilesData = await profilesRes.json();
    const categoriesData = await categoriesRes.json();
    setSkills(skillsData);
    setProfiles(profilesData);
    setCategoriesConfig(categoriesData);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const enabledSkills = skills.filter((s) => s.enabled);
  const disabledSkills = skills.filter((s) => !s.enabled);
  const totalTokens = enabledSkills.reduce((sum, s) => sum + s.estimatedTokens, 0);
  const sortedCategories = [...categoriesConfig.categories].sort((a, b) => a.order - b.order);

  async function toggleSkill(name: string, enabled: boolean) {
    await fetch("/api/skills", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, enabled }),
    });
    setSkills((prev) => prev.map((s) => (s.name === name ? { ...s, enabled } : s)));
    setActiveProfile(null);
    toast.success(enabled ? tf(lang, "toastEnabled", name) : tf(lang, "toastDisabled", name));
  }

  async function applyProfile(name: string) {
    const res = await fetch("/api/profiles", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    const result = await res.json();
    setActiveProfile(name);
    await fetchData();
    toast.success(tf(lang, "toastApplied", name, result.enabled.length, result.disabled.length));
  }

  async function deleteProfile(name: string) {
    await fetch("/api/profiles", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    setProfiles((prev) => prev.filter((p) => p.name !== name));
    if (activeProfile === name) setActiveProfile(null);
    toast.success(tf(lang, "toastDeleted", name));
  }

  async function createProfile() {
    if (!newProfileName.trim() || selectedSkillNames.size === 0) return;
    const profile: Profile = { name: newProfileName.trim(), skills: [...selectedSkillNames] };
    await fetch("/api/profiles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
    setProfiles((prev) => [...prev, profile]);
    setActiveProfile(profile.name);
    setNewProfileName("");
    setSelectedSkillNames(new Set());
    setNewProfileDialogOpen(false);
    toast.success(tf(lang, "toastCreated", profile.name, profile.skills.length));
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

  function getProfileSkillCount(profile: Profile): number {
    if (profile.skills.includes("*")) return skills.length;
    return profile.skills.filter((ps) => {
      if (ps.endsWith("*")) {
        const prefix = ps.slice(0, -1);
        return skills.some((s) => s.name.startsWith(prefix));
      }
      return skills.some((s) => s.name === ps);
    }).length;
  }

  function getProfileTokenEstimate(profile: Profile): number {
    const names = new Set<string>();
    for (const ps of profile.skills) {
      if (ps === "*") {
        skills.forEach((s) => names.add(s.name));
      } else if (ps.endsWith("*")) {
        const prefix = ps.slice(0, -1);
        skills.filter((s) => s.name.startsWith(prefix)).forEach((s) => names.add(s.name));
      } else {
        names.add(ps);
      }
    }
    return skills.filter((s) => names.has(s.name)).reduce((sum, s) => sum + s.estimatedTokens, 0);
  }

  function skillsInCategory(catId: string) {
    return skills.filter((s) => s.categoryId === catId);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-muted-foreground flex items-center gap-2">
          <Cpu className="animate-spin" size={20} />
          {t(lang, "loadingSkills")}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Toaster richColors />
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{t(lang, "title")}</h1>
            <p className="text-muted-foreground text-sm mt-1">{t(lang, "subtitle")}</p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="text-sm py-1 px-3">
              <Cpu size={14} className="mr-1.5" />
              {enabledSkills.length}/{skills.length} {t(lang, "active")}
            </Badge>
            <Badge variant="outline" className="text-sm py-1 px-3">
              <Tag size={14} className="mr-1.5" />
              ~{totalTokens.toLocaleString()} {t(lang, "tokens")}
            </Badge>
            <Button size="sm" variant="ghost" onClick={toggleLang} className="gap-1.5">
              <Languages size={14} />
              {lang === "en" ? "中文" : "EN"}
            </Button>
          </div>
        </div>

        <Separator />

        {/* Profiles */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Layers size={18} />
              {t(lang, "profiles")}
            </h2>
            <Dialog open={newProfileDialogOpen} onOpenChange={setNewProfileDialogOpen}>
              <DialogTrigger render={<Button size="sm" variant="outline" />}>
                <Plus size={14} className="mr-1" />
                {t(lang, "saveCurrentAsProfile")}
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg max-h-[80vh] flex flex-col">
                <DialogHeader>
                  <DialogTitle>{t(lang, "createProfile")}</DialogTitle>
                  <DialogDescription>{t(lang, "createProfileDesc")}</DialogDescription>
                </DialogHeader>
                <div className="py-2 space-y-3 flex-1 overflow-y-auto">
                  <div>
                    <Label htmlFor="profile-name">{t(lang, "profileName")}</Label>
                    <Input
                      id="profile-name"
                      value={newProfileName}
                      onChange={(e) => setNewProfileName(e.target.value)}
                      placeholder={t(lang, "profileNamePlaceholder")}
                      className="mt-2"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">
                      {lang === "zh" ? "选择技能" : "Select Skills"}
                    </span>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs"
                        onClick={() => {
                          setSelectedSkillNames(new Set(skills.map((s) => s.name)));
                        }}
                      >
                        {lang === "zh" ? "全选" : "Select All"}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs"
                        onClick={() => setSelectedSkillNames(new Set())}
                      >
                        {lang === "zh" ? "清空" : "Clear"}
                      </Button>
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {lang === "zh"
                      ? `已选 ${selectedSkillNames.size} 个技能`
                      : `${selectedSkillNames.size} skill${selectedSkillNames.size !== 1 ? "s" : ""} selected`
                    }
                  </div>
                  <div className="space-y-1">
                    {sortedCategories.map((cat) => {
                      const catSkills = skills.filter((s) => s.categoryId === cat.id);
                      if (catSkills.length === 0) return null;
                      const allSelected = catSkills.every((s) => selectedSkillNames.has(s.name));
                      const someSelected = catSkills.some((s) => selectedSkillNames.has(s.name));
                      return (
                        <div key={cat.id}>
                          <div className="flex items-center gap-2 py-1">
                            <input
                              type="checkbox"
                              checked={allSelected}
                              ref={(el) => {
                                if (el) el.indeterminate = someSelected && !allSelected;
                              }}
                              onChange={() => {
                                if (allSelected) {
                                  setSelectedSkillNames((prev) => {
                                    const next = new Set(prev);
                                    catSkills.forEach((s) => next.delete(s.name));
                                    return next;
                                  });
                                } else {
                                  setSelectedSkillNames((prev) => {
                                    const next = new Set(prev);
                                    catSkills.forEach((s) => next.add(s.name));
                                    return next;
                                  });
                                }
                              }}
                              className="rounded"
                            />
                            <span className="text-xs font-semibold text-muted-foreground">{cat.name}</span>
                          </div>
                          <div className="ml-5 space-y-0.5">
                            {catSkills.map((skill) => (
                              <label
                                key={skill.name}
                                className="flex items-center gap-2 py-1 px-2 rounded hover:bg-accent/50 cursor-pointer"
                              >
                                <input
                                  type="checkbox"
                                  checked={selectedSkillNames.has(skill.name)}
                                  onChange={() => {
                                    setSelectedSkillNames((prev) => {
                                      const next = new Set(prev);
                                      if (next.has(skill.name)) next.delete(skill.name);
                                      else next.add(skill.name);
                                      return next;
                                    });
                                  }}
                                  className="rounded"
                                />
                                <span className="text-sm flex-1">{skill.name}</span>
                                <span className="text-xs text-muted-foreground">
                                  ~{skill.estimatedTokens.toLocaleString()} {t(lang, "tokens")}
                                </span>
                              </label>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={createProfile} disabled={!newProfileName.trim() || selectedSkillNames.size === 0}>
                    {t(lang, "create")}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {profiles.map((profile) => {
              const count = getProfileSkillCount(profile);
              const tokens = getProfileTokenEstimate(profile);
              const isActive = activeProfile === profile.name;
              return (
                <Card key={profile.name} className={`cursor-pointer transition-all hover:shadow-md ${isActive ? "ring-2 ring-primary" : ""}`}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">{profile.name}</CardTitle>
                      {isActive && (
                        <Badge variant="default" className="text-xs">
                          <Check size={10} className="mr-1" />
                          {t(lang, "activeBadge")}
                        </Badge>
                      )}
                    </div>
                    <CardDescription className="text-xs">
                      {tf(lang, "skill", count)} · ~{tokens.toLocaleString()} {t(lang, "tokens")}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0 flex gap-2">
                    <Button size="sm" variant="default" className="flex-1" onClick={() => applyProfile(profile.name)}>
                      <Power size={12} className="mr-1" />
                      {t(lang, "apply")}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => deleteProfile(profile.name)}>
                      <Trash2 size={12} />
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
            {profiles.length === 0 && (
              <div className="col-span-full text-center py-8 text-muted-foreground text-sm">
                <FolderOpen size={32} className="mx-auto mb-2 opacity-50" />
                {t(lang, "noProfiles")}
              </div>
            )}
          </div>
        </div>

        <Separator />

        {/* Skills */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Cpu size={18} />
              {t(lang, "skills")}
            </h2>
            <Button size="sm" variant="outline" onClick={() => setCategoryDialogOpen(true)}>
              <Settings2 size={14} className="mr-1" />
              {t(lang, "manageCategories")}
            </Button>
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
              <div className="flex items-center gap-2 mb-3">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={disabledSkills.length === 0}
                  onClick={async () => {
                    for (const s of disabledSkills) await toggleSkill(s.name, true);
                    setActiveProfile(null);
                  }}
                >
                  <Power size={14} className="mr-1" />
                  {t(lang, "enableAll")}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={enabledSkills.length === 0}
                  onClick={async () => {
                    for (const s of enabledSkills) await toggleSkill(s.name, false);
                    setActiveProfile(null);
                  }}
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
                            onClick={async () => {
                              for (const s of catDisabled) await toggleSkill(s.name, true);
                              setActiveProfile(null);
                            }}
                          >
                            <Power size={12} className="mr-1" />
                            {t(lang, "enableAll")}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs"
                            disabled={catEnabled.length === 0}
                            onClick={async () => {
                              for (const s of catEnabled) await toggleSkill(s.name, false);
                              setActiveProfile(null);
                            }}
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
                            profiles={profiles}
                            lang={lang}
                            onToggle={toggleSkill}
                            onAssign={assignSkillToCategory}
                            onApplyProfile={applyProfile}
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
                      onClick={async () => {
                        for (const s of tabDisabled) await toggleSkill(s.name, true);
                        setActiveProfile(null);
                      }}
                    >
                      <Power size={14} className="mr-1" />
                      {t(lang, "enableAll")}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={tabEnabled.length === 0}
                      onClick={async () => {
                        for (const s of tabEnabled) await toggleSkill(s.name, false);
                        setActiveProfile(null);
                      }}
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
                        profiles={profiles}
                        lang={lang}
                        onToggle={toggleSkill}
                        onAssign={assignSkillToCategory}
                        onApplyProfile={applyProfile}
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
                      onClick={async () => {
                        for (const s of catDisabled) await toggleSkill(s.name, true);
                        setActiveProfile(null);
                      }}
                    >
                      <Power size={14} className="mr-1" />
                      {t(lang, "enableAll")}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={catEnabled.length === 0}
                      onClick={async () => {
                        for (const s of catEnabled) await toggleSkill(s.name, false);
                        setActiveProfile(null);
                      }}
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
                        profiles={profiles}
                        lang={lang}
                        onToggle={toggleSkill}
                        onAssign={assignSkillToCategory}
                        onApplyProfile={applyProfile}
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
    </div>
  );
}
