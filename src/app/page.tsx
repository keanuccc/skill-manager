"use client";

import { useState, useEffect, useCallback } from "react";
import { useTheme } from "next-themes";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { Cpu, Tag, Languages, Globe, FolderOpen, List, Moon, Sun, Layers } from "lucide-react";
import { type SkillInfo, type Lang } from "@/lib/types";
import { t } from "@/lib/i18n";
import { SkillListTab } from "@/components/skill-list-tab";
import { GlobalSkillsTab } from "@/components/global-skills-tab";
import { ProjectSkillsTab } from "@/components/project-skills-tab";
import { ProfilesTab } from "@/components/profiles-tab";
import { ErrorBoundary } from "@/components/error-boundary";

export default function Home() {
  const [lang, setLang] = useState<Lang>("en");
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    const saved = localStorage.getItem("lang") as Lang | null;
    const id = setTimeout(() => {
      setLang(saved || (navigator.language.startsWith("zh") ? "zh" : "en"));
    }, 0);
    return () => clearTimeout(id);
  }, []);
  const [topTab, setTopTab] = useState("list");
  const [listStats, setListStats] = useState({ enabled: 0, total: 0, tokens: 0 });
  const [globalStats, setGlobalStats] = useState({ count: 0, tokens: 0 });
  const [projectStats, setProjectStats] = useState({ schemes: 0, totalSkills: 0 });
  const [profileStats, setProfileStats] = useState({ count: 0 });

  const fetchStats = useCallback(async (signal?: AbortSignal) => {
    try {
      if (topTab === "list" || topTab === "global") {
        const res = await fetch("/api/skills", { signal });
        if (!res.ok) return;
        const skills: SkillInfo[] = await res.json();
        const enabled = skills.filter((s) => s.enabled);
        const global = skills.filter((s) => s.isGlobal);
        setListStats({
          enabled: enabled.length,
          total: skills.length,
          tokens: enabled.reduce((sum, s) => sum + s.estimatedTokens, 0),
        });
        setGlobalStats({
          count: global.length,
          tokens: global.reduce((sum, s) => sum + s.estimatedTokens, 0),
        });
      } else if (topTab === "project") {
        const res = await fetch("/api/project-skills", { signal });
        if (!res.ok) return;
        const schemes = await res.json();
        const totalSkills = schemes.reduce((sum: number, s: { skills: string[] }) => sum + s.skills.length, 0);
        setProjectStats({ schemes: schemes.length, totalSkills });
      } else if (topTab === "profiles") {
        const res = await fetch("/api/profiles", { signal });
        if (!res.ok) return;
        const profiles = await res.json();
        setProfileStats({ count: profiles.length });
      }
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      toast.error(t(lang, "loadFailed"));
    }
  }, [topTab, lang]);

  useEffect(() => {
    const controller = new AbortController();
    const id = setTimeout(() => {
      void fetchStats(controller.signal);
    }, 0);
    return () => {
      clearTimeout(id);
      controller.abort();
    };
  }, [fetchStats]);

  // Keyboard shortcuts
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === "1") { e.preventDefault(); setTopTab("list"); }
        else if (e.key === "2") { e.preventDefault(); setTopTab("global"); }
        else if (e.key === "3") { e.preventDefault(); setTopTab("project"); }
        else if (e.key === "4") { e.preventDefault(); setTopTab("profiles"); }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function toggleLang() {
    const next = lang === "en" ? "zh" : "en";
    setLang(next);
    localStorage.setItem("lang", next);
  }

  function toggleTheme() {
    setTheme(theme === "dark" ? "light" : "dark");
  }

  return (
    <ErrorBoundary>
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
            {topTab === "list" && (
              <>
                <Badge variant="outline" className="text-sm py-1 px-3">
                  <Cpu size={14} className="mr-1.5" />
                  {listStats.enabled}/{listStats.total} {t(lang, "active")}
                </Badge>
                <Badge variant="outline" className="text-sm py-1 px-3">
                  <Tag size={14} className="mr-1.5" />
                  ~{listStats.tokens.toLocaleString()} {t(lang, "tokens")}
                </Badge>
              </>
            )}
            {topTab === "global" && (
              <>
                <Badge variant="outline" className="text-sm py-1 px-3">
                  <Globe size={14} className="mr-1.5" />
                  {globalStats.count} {t(lang, "globalSkillCount")}
                </Badge>
                {globalStats.count > 0 && (
                  <Badge variant="outline" className="text-sm py-1 px-3">
                    <Tag size={14} className="mr-1.5" />
                    ~{globalStats.tokens.toLocaleString()} {t(lang, "tokens")}
                  </Badge>
                )}
              </>
            )}
            {topTab === "project" && (
              <>
                <Badge variant="outline" className="text-sm py-1 px-3">
                  <FolderOpen size={14} className="mr-1.5" />
                  {projectStats.schemes} {t(lang, "schemes")}
                </Badge>
                <Badge variant="outline" className="text-sm py-1 px-3">
                  <Cpu size={14} className="mr-1.5" />
                  {projectStats.totalSkills} {lang === "zh" ? "个技能" : "skills"}
                </Badge>
              </>
            )}
            {topTab === "profiles" && (
              <Badge variant="outline" className="text-sm py-1 px-3">
                <Layers size={14} className="mr-1.5" />
                {profileStats.count} {t(lang, "profiles")}
              </Badge>
            )}
            <Button size="sm" variant="ghost" onClick={toggleTheme} aria-label={t(lang, "toggleTheme")}>
              <Sun size={14} className="rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon size={14} className="absolute rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </Button>
            <Button size="sm" variant="ghost" onClick={toggleLang} className="gap-1.5">
              <Languages size={14} />
              {lang === "en" ? "中文" : "EN"}
            </Button>
          </div>
        </div>

        <Separator />

        {/* Three top-level Tabs */}
        <Tabs value={topTab} onValueChange={setTopTab}>
          <TabsList className="mb-4">
            <TabsTrigger value="list" className="gap-1.5">
              <List size={14} />
              {t(lang, "skillList")}
            </TabsTrigger>
            <TabsTrigger value="global" className="gap-1.5">
              <Globe size={14} />
              {t(lang, "globalSkills")}
            </TabsTrigger>
            <TabsTrigger value="project" className="gap-1.5">
              <FolderOpen size={14} />
              {t(lang, "projectSkills")}
            </TabsTrigger>
            <TabsTrigger value="profiles" className="gap-1.5">
              <Layers size={14} />
              {t(lang, "profiles")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="list">
            <SkillListTab lang={lang} onDataChange={fetchStats} />
          </TabsContent>

          <TabsContent value="global">
            <GlobalSkillsTab lang={lang} onDataChange={fetchStats} />
          </TabsContent>

          <TabsContent value="project">
            <ProjectSkillsTab lang={lang} onDataChange={fetchStats} />
          </TabsContent>

          <TabsContent value="profiles">
            <ProfilesTab lang={lang} onDataChange={fetchStats} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
    </ErrorBoundary>
  );
}
