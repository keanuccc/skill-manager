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
  agentId: string;
  onDataChange?: () => void;
}

export function ProfilesTab({ lang, agentId, onDataChange }: ProfilesTabProps) {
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

  function computeProfileImpact(profile: Profile) {
    const globPattern = profile.skills.includes("*");
    const shouldEnable = (name: string) =>
      globPattern ||
      profile.skills.includes(name) ||
      profile.skills.some((p) => p.endsWith("*") && name.startsWith(p.slice(0, -1)));
    const toEnable = skills.filter((s) => shouldEnable(s.name) && !s.enabled).length;
    const toDisable = skills.filter((s) => !shouldEnable(s.name) && s.enabled).length;
    return { toEnable, toDisable };
  }

  const fetchData = useCallback(async () => {
    try {
      const [profilesRes, skillsRes, categoriesRes] = await Promise.all([
        fetch(`/api/profiles?agent=${agentId}`),
        fetch(`/api/skills?agent=${agentId}`),
        fetch(`/api/categories?agent=${agentId}`),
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
  }, [lang, agentId]);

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
      body: JSON.stringify({ ...profile, agent: agentId }),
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
      body: JSON.stringify({ name: applyingProfile.name, agent: agentId }),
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
      body: JSON.stringify({ name: profileToDelete, agent: agentId }),
    });
    toast.success(tf(lang, "toastDeleted", profileToDelete));
    setProfileToDelete(null);
    await fetchData();
  }

  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="animate-fade-up flex items-center gap-3 rounded-2xl border border-border/60 bg-card/50 p-4 shadow-elevation"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className="size-8 rounded-xl bg-gradient-to-r from-primary/[0.06] via-primary/[0.12] to-primary/[0.06] animate-shimmer" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 w-28 rounded bg-gradient-to-r from-primary/[0.06] via-primary/[0.12] to-primary/[0.06] animate-shimmer" />
              <div className="h-2.5 w-44 rounded bg-gradient-to-r from-primary/[0.06] via-primary/[0.12] to-primary/[0.06] animate-shimmer" />
            </div>
            <div className="h-7 w-20 rounded-lg bg-gradient-to-r from-primary/[0.06] via-primary/[0.12] to-primary/[0.06] animate-shimmer" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-xl border border-primary/25 bg-gradient-to-br from-primary/25 to-primary/5 text-primary shadow-[0_0_16px_-4px_color-mix(in_oklab,var(--primary)_45%,transparent)]">
            <Layers size={14} />
          </span>
          <span className="display text-base font-semibold tracking-tight">{t(lang, "profiles")}</span>
          <span className="font-code text-xs font-normal text-muted-foreground tabular-nums">
            {profiles.length}
          </span>
        </h2>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setCreateDialogOpen(true)}
          className="hover:-translate-y-px"
        >
          <Plus size={14} className="mr-1" />
          {t(lang, "createProfile")}
        </Button>
      </div>

      {profiles.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border/80 bg-muted/20 py-14 text-sm text-muted-foreground">
          <span className="flex size-12 items-center justify-center rounded-2xl border border-border/70 bg-background/50">
            <Layers size={22} className="opacity-60" />
          </span>
          {t(lang, "noProfiles")}
        </div>
      ) : (
        <div className="grid gap-3">
          {profiles.map((profile) => (
            <Card key={profile.name} className="group relative overflow-hidden bg-card/90">
              <span
                aria-hidden
                className="absolute left-0 top-0 h-full w-[3px] bg-gradient-to-b from-primary via-primary/60 to-primary/10 opacity-0 shadow-[0_0_12px_color-mix(in_oklab,var(--primary)_40%,transparent)] transition-opacity duration-300 group-hover:opacity-100"
              />
              <span aria-hidden className="sheen pointer-events-none absolute inset-0" />
              <CardContent className="relative flex items-center justify-between gap-3 py-3 pl-4 pr-4">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-gradient-to-br from-primary/25 to-primary/5 text-primary shadow-[0_0_14px_-5px_color-mix(in_oklab,var(--primary)_45%,transparent)]">
                    <Layers size={15} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="display font-semibold text-sm">{profile.name}</span>
                      {profile.skills.length === 0 && (
                        <span className="rounded-md bg-muted/50 px-1.5 py-0.5 text-[10px] text-muted-foreground">
                          {lang === "zh" ? "空方案" : "Empty"}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-xs text-muted-foreground">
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
                      <div className="mt-1.5 flex gap-1 flex-wrap">
                        {profile.skills.slice(0, 5).map((name) => (
                          <Badge key={name} variant="secondary" className="h-4 px-1.5 py-0 text-[10px]">
                            {name}
                          </Badge>
                        ))}
                        {profile.skills.length > 5 && (
                          <Badge variant="outline" className="h-4 px-1.5 py-0 text-[10px]">
                            +{profile.skills.length - 5}
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button size="sm" variant="outline" onClick={() => { setApplyingProfile(profile); setApplyDialogOpen(true); }} aria-label={t(lang, "apply")}>
                    <Play size={14} className="mr-1" />
                    {t(lang, "apply")}
                  </Button>
                  <Button size="sm" variant="ghost" className="text-muted-foreground hover:text-destructive" onClick={() => requestDeleteProfile(profile.name)} aria-label={lang === "zh" ? "删除" : "Delete"}>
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
                ? `将应用"${applyingProfile?.name}"方案，按以下影响启用/禁用技能。`
                : `Apply profile "${applyingProfile?.name}" with the following impact.`
              }
            </DialogDescription>
          </DialogHeader>
          {applyingProfile && (
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-success/25 bg-success/[0.06] p-3 text-center">
                <div className="font-code text-xl font-semibold text-success tabular-nums">
                  {computeProfileImpact(applyingProfile).toEnable}
                </div>
                <div className="mt-0.5 text-xs text-muted-foreground">
                  {lang === "zh" ? "将启用" : "Will enable"}
                </div>
              </div>
              <div className="rounded-xl border border-warning/25 bg-warning/[0.06] p-3 text-center">
                <div className="font-code text-xl font-semibold text-warning tabular-nums">
                  {computeProfileImpact(applyingProfile).toDisable}
                </div>
                <div className="mt-0.5 text-xs text-muted-foreground">
                  {lang === "zh" ? "将禁用" : "Will disable"}
                </div>
              </div>
            </div>
          )}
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
