"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { SkillSelector } from "@/components/skill-selector";
import { toast } from "sonner";
import { Plus, Trash2, Play, Layers } from "lucide-react";
import { type Profile, type SkillInfo, type CategoryItem, type Lang } from "@/lib/types";
import { t, tf } from "@/lib/i18n";

interface ProfilesTabProps {
  lang: Lang;
  onDataChange?: () => void;
}

export function ProfilesTab({ lang, onDataChange }: ProfilesTabProps) {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [skills, setSkills] = useState<SkillInfo[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [selectedSkills, setSelectedSkills] = useState<Set<string>>(new Set());
  const [applyDialogOpen, setApplyDialogOpen] = useState(false);
  const [applyingProfile, setApplyingProfile] = useState<Profile | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [profileToDelete, setProfileToDelete] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const [profilesRes, skillsRes, categoriesRes] = await Promise.all([
        fetch("/api/profiles"),
        fetch("/api/skills"),
        fetch("/api/categories"),
      ]);
      if (!profilesRes.ok || !skillsRes.ok || !categoriesRes.ok) throw new Error("Failed to fetch");
      setProfiles(await profilesRes.json());
      setSkills(await skillsRes.json());
      const catData = await categoriesRes.json();
      setCategories([...catData.categories].sort((a: CategoryItem, b: CategoryItem) => a.order - b.order));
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

  async function handleCreateProfile() {
    if (!profileName.trim()) return;
    const profile: Profile = { name: profileName.trim(), skills: [...selectedSkills] };
    const res = await fetch("/api/profiles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({ error: "Failed" }));
      toast.error(data.error || "Failed to save profile");
      return;
    }
    toast.success(tf(lang, "toastCreated", profileName.trim()));
    setProfileName("");
    setSelectedSkills(new Set());
    setCreateDialogOpen(false);
    await fetchData();
  }

  async function handleApplyProfile() {
    if (!applyingProfile) return;
    const res = await fetch("/api/profiles", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: applyingProfile.name }),
    });
    const result = await res.json();
    if (result.enabled && result.disabled) {
      toast.success(tf(lang, "toastApplied", applyingProfile.name, result.enabled.length));
    } else {
      toast.error(t(lang, "loadFailed"));
    }
    setApplyDialogOpen(false);
    setApplyingProfile(null);
    onDataChange?.();
    await fetchData();
  }

  function requestDeleteProfile(name: string) {
    setProfileToDelete(name);
    setDeleteDialogOpen(true);
  }

  async function handleDeleteProfile() {
    if (!profileToDelete) return;
    await fetch("/api/profiles", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: profileToDelete }),
    });
    toast.success(tf(lang, "toastDeleted", profileToDelete));
    setProfileToDelete(null);
    await fetchData();
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-muted-foreground flex items-center gap-2">
          <Layers className="animate-spin" size={20} />
          {t(lang, "loadingSkills")}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Layers size={18} />
          {t(lang, "profiles")}
        </h2>
        <Button size="sm" variant="outline" onClick={() => setCreateDialogOpen(true)}>
          <Plus size={14} className="mr-1" />
          {t(lang, "createProfile")}
        </Button>
      </div>

      {profiles.length === 0 ? (
        <div className="text-sm text-muted-foreground text-center py-8">
          {t(lang, "noProfiles")}
        </div>
      ) : (
        <div className="grid gap-3">
          {profiles.map((profile) => (
            <Card key={profile.name}>
              <CardContent className="py-3 px-4 flex items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm">{profile.name}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {profile.skills.length === 0
                      ? (lang === "zh" ? "空方案" : "Empty profile")
                      : profile.skills.includes("*")
                        ? tf(lang, "all", skills.length)
                        : `${profile.skills.length} ${t(lang, "skills")}`
                    }
                    {profile.skills.length > 0 && !profile.skills.includes("*") && (
                      <span className="ml-2">
                        ~{profile.skills.reduce((sum, name) => {
                          const s = skills.find((sk) => sk.name === name);
                          return sum + (s?.estimatedTokens || 0);
                        }, 0).toLocaleString()} {t(lang, "tokens")}
                      </span>
                    )}
                  </div>
                  {profile.skills.length > 0 && !profile.skills.includes("*") && (
                    <div className="flex gap-1 mt-1.5 flex-wrap">
                      {profile.skills.slice(0, 5).map((name) => (
                        <Badge key={name} variant="secondary" className="text-xs px-1.5 py-0 h-4">
                          {name}
                        </Badge>
                      ))}
                      {profile.skills.length > 5 && (
                        <Badge variant="outline" className="text-xs px-1.5 py-0 h-4">
                          +{profile.skills.length - 5}
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button size="sm" variant="outline" onClick={() => { setApplyingProfile(profile); setApplyDialogOpen(true); }} aria-label={t(lang, "apply")}>
                    <Play size={14} className="mr-1" />
                    {t(lang, "apply")}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => requestDeleteProfile(profile.name)} aria-label={lang === "zh" ? "删除" : "Delete"}>
                    <Trash2 size={14} />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create Profile Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t(lang, "createProfile")}</DialogTitle>
            <DialogDescription>{t(lang, "createProfileDesc")}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">{t(lang, "profileName")}</label>
              <Input
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                placeholder={t(lang, "profileNamePlaceholder")}
                className="mt-1"
              />
            </div>
            <SkillSelector
              skills={skills}
              categories={categories}
              selected={selectedSkills}
              onSelectedChange={setSelectedSkills}
              lang={lang}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>{t(lang, "cancel")}</Button>
            <Button onClick={handleCreateProfile} disabled={!profileName.trim()}>{t(lang, "create")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Apply Profile Dialog */}
      <Dialog open={applyDialogOpen} onOpenChange={setApplyDialogOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{tf(lang, "toastApplied", applyingProfile?.name || "", "")}</DialogTitle>
            <DialogDescription>
              {lang === "zh"
                ? `将应用"${applyingProfile?.name}"方案，启用/禁用相应技能。`
                : `Apply profile "${applyingProfile?.name}" to enable/disable skills accordingly.`
              }
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApplyDialogOpen(false)}>{t(lang, "cancel")}</Button>
            <Button onClick={handleApplyProfile}>{t(lang, "apply")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Profile Confirm */}
      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title={t(lang, "confirmDelete")}
        description={tf(lang, "confirmDeleteDesc", profileToDelete || "")}
        confirmLabel={lang === "zh" ? "删除" : "Delete"}
        cancelLabel={t(lang, "cancel")}
        onConfirm={handleDeleteProfile}
      />
    </div>
  );
}
