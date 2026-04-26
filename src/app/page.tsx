"use client";

import { useState, useEffect, useCallback } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toaster } from "sonner";
import { Cpu, Tag, Languages, Globe, FolderOpen } from "lucide-react";
import { type SkillInfo, type Lang } from "@/lib/types";
import { t } from "@/lib/i18n";
import { GlobalSkillsTab } from "@/components/global-skills-tab";
import { ProjectSkillsTab } from "@/components/project-skills-tab";

export default function Home() {
  const [lang, setLang] = useState<Lang>(() => {
    if (typeof window === "undefined") return "en";
    return (localStorage.getItem("lang") as Lang) || (navigator.language.startsWith("zh") ? "zh" : "en");
  });
  const [topTab, setTopTab] = useState("global");
  const [globalStats, setGlobalStats] = useState({ enabled: 0, total: 0, tokens: 0 });
  const [projectStats, setProjectStats] = useState({ schemes: 0, totalSkills: 0 });

  const fetchStats = useCallback(async () => {
    if (topTab === "global") {
      const res = await fetch("/api/skills");
      const skills: SkillInfo[] = await res.json();
      const enabled = skills.filter((s) => s.enabled);
      setGlobalStats({
        enabled: enabled.length,
        total: skills.length,
        tokens: enabled.reduce((sum, s) => sum + s.estimatedTokens, 0),
      });
    } else {
      const res = await fetch("/api/project-skills");
      const schemes = await res.json();
      const totalSkills = schemes.reduce((sum: number, s: { skills: string[] }) => sum + s.skills.length, 0);
      setProjectStats({ schemes: schemes.length, totalSkills });
    }
  }, [topTab]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  function toggleLang() {
    const next = lang === "en" ? "zh" : "en";
    setLang(next);
    localStorage.setItem("lang", next);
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
            {topTab === "global" ? (
              <>
                <Badge variant="outline" className="text-sm py-1 px-3">
                  <Cpu size={14} className="mr-1.5" />
                  {globalStats.enabled}/{globalStats.total} {t(lang, "active")}
                </Badge>
                <Badge variant="outline" className="text-sm py-1 px-3">
                  <Tag size={14} className="mr-1.5" />
                  ~{globalStats.tokens.toLocaleString()} {t(lang, "tokens")}
                </Badge>
              </>
            ) : (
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
            <Button size="sm" variant="ghost" onClick={toggleLang} className="gap-1.5">
              <Languages size={14} />
              {lang === "en" ? "中文" : "EN"}
            </Button>
          </div>
        </div>

        <Separator />

        {/* Top-level Tabs */}
        <Tabs value={topTab} onValueChange={setTopTab}>
          <TabsList className="mb-4">
            <TabsTrigger value="global" className="gap-1.5">
              <Globe size={14} />
              {t(lang, "globalSkills")}
            </TabsTrigger>
            <TabsTrigger value="project" className="gap-1.5">
              <FolderOpen size={14} />
              {t(lang, "projectSkills")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="global">
            <GlobalSkillsTab lang={lang} />
          </TabsContent>

          <TabsContent value="project">
            <ProjectSkillsTab lang={lang} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
