"use client";

import { useState, useEffect, useCallback } from "react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import {
  Terminal,
  List,
  Globe,
  FolderOpen,
  Layers,
  Moon,
  Sun,
  Languages,
  Cpu,
  Tag,
  Plus,
  type LucideIcon,
} from "lucide-react";
import { type SkillInfo, type AgentConfig, type Lang } from "@/lib/types";
import { t, type StringKeys } from "@/lib/i18n";
import { SkillListTab } from "@/components/skill-list-tab";
import { GlobalSkillsTab } from "@/components/global-skills-tab";
import { ProjectSkillsTab } from "@/components/project-skills-tab";
import { ProfilesTab } from "@/components/profiles-tab";
import { ErrorBoundary } from "@/components/error-boundary";
import { AgentManagerDialog } from "@/components/agent-manager-dialog";

type TopTab = "list" | "global" | "project" | "profiles";

const NAV: { id: TopTab; labelKey: StringKeys; icon: LucideIcon; kbd: string }[] = [
  { id: "list", labelKey: "skillList", icon: List, kbd: "1" },
  { id: "global", labelKey: "globalSkills", icon: Globe, kbd: "2" },
  { id: "project", labelKey: "projectSkills", icon: FolderOpen, kbd: "3" },
  { id: "profiles", labelKey: "profiles", icon: Layers, kbd: "4" },
];

const PAGE_META: Record<TopTab, { titleKey: StringKeys; desc: Record<Lang, string> }> = {
  list: {
    titleKey: "skillList",
    desc: {
      en: "Browse, enable and organize every installed skill",
      zh: "浏览、启用并组织所有已安装的技能",
    },
  },
  global: {
    titleKey: "globalSkills",
    desc: {
      en: "Skills that apply to every project",
      zh: "对所有项目生效的技能",
    },
  },
  project: {
    titleKey: "projectSkills",
    desc: {
      en: "Compose skill schemes and deploy them to any project",
      zh: "组合技能方案并一键部署到任意项目",
    },
  },
  profiles: {
    titleKey: "profiles",
    desc: {
      en: "Save and switch between skill combinations",
      zh: "保存并切换不同的技能组合",
    },
  },
};

function StatPill({
  icon: Icon,
  label,
  value,
  delay = 0,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  delay?: number;
}) {
  return (
    <div
      className="animate-fade-up flex items-center gap-2.5 rounded-xl border border-border/70 bg-card/60 py-1.5 pl-1.5 pr-3 shadow-elevation backdrop-blur-sm"
      style={{ animationDelay: `${delay}ms` }}
    >
      <span className="flex size-6 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary shadow-[0_0_12px_-4px_color-mix(in_oklab,var(--primary)_45%,transparent)]">
        <Icon size={12} />
      </span>
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="font-code text-xs font-semibold tabular-nums text-foreground">
        {value}
      </span>
    </div>
  );
}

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

  const [topTab, setTopTab] = useState<TopTab>("list");
  const [agents, setAgents] = useState<AgentConfig[]>([]);
  const [selectedAgent, setSelectedAgent] = useState("claude");
  const [agentDialogOpen, setAgentDialogOpen] = useState(false);
  const [listStats, setListStats] = useState({ enabled: 0, total: 0, tokens: 0 });
  const [globalStats, setGlobalStats] = useState({ count: 0, tokens: 0 });
  const [projectStats, setProjectStats] = useState({ schemes: 0, totalSkills: 0 });
  const [profileStats, setProfileStats] = useState({ count: 0 });

  const loadAgents = useCallback(async () => {
    try {
      const res = await fetch("/api/agents");
      if (!res.ok) return;
      const data: AgentConfig[] = await res.json();
      setAgents(data);
      setSelectedAgent((prev) => (data.some((a) => a.id === prev) ? prev : "claude"));
    } catch {
      // ignore agent list failures
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      void loadAgents();
    }, 0);
    return () => clearTimeout(id);
  }, [loadAgents]);

  const fetchStats = useCallback(
    async (signal?: AbortSignal) => {
      try {
        if (topTab === "list" || topTab === "global") {
          const res = await fetch(`/api/skills?agent=${selectedAgent}`, { signal });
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
          const res = await fetch(`/api/project-skills?agent=${selectedAgent}`, { signal });
          if (!res.ok) return;
          const schemes = await res.json();
          const totalSkills = schemes.reduce(
            (sum: number, s: { skills: string[] }) => sum + s.skills.length,
            0
          );
          setProjectStats({ schemes: schemes.length, totalSkills });
        } else if (topTab === "profiles") {
          const res = await fetch(`/api/profiles?agent=${selectedAgent}`, { signal });
          if (!res.ok) return;
          const profiles = await res.json();
          setProfileStats({ count: profiles.length });
        }
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
        toast.error(t(lang, "loadFailed"));
      }
    },
    [topTab, lang, selectedAgent]
  );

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
        if (e.key === "1") {
          e.preventDefault();
          setTopTab("list");
        } else if (e.key === "2") {
          e.preventDefault();
          setTopTab("global");
        } else if (e.key === "3") {
          e.preventDefault();
          setTopTab("project");
        } else if (e.key === "4") {
          e.preventDefault();
          setTopTab("profiles");
        }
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

  function renderStats() {
    switch (topTab) {
      case "list":
        return (
          <>
            <StatPill
              icon={Cpu}
              label={t(lang, "active")}
              value={`${listStats.enabled}/${listStats.total}`}
              delay={40}
            />
            <StatPill
              icon={Tag}
              label={t(lang, "tokens")}
              value={`~${listStats.tokens.toLocaleString()}`}
              delay={90}
            />
          </>
        );
      case "global":
        return (
          <>
            <StatPill
              icon={Globe}
              label={t(lang, "globalSkillCount")}
              value={String(globalStats.count)}
              delay={40}
            />
            {globalStats.count > 0 && (
              <StatPill
                icon={Tag}
                label={t(lang, "tokens")}
                value={`~${globalStats.tokens.toLocaleString()}`}
                delay={90}
              />
            )}
          </>
        );
      case "project":
        return (
          <>
            <StatPill
              icon={FolderOpen}
              label={t(lang, "schemes")}
              value={String(projectStats.schemes)}
              delay={40}
            />
            <StatPill
              icon={Cpu}
              label={lang === "zh" ? "技能" : "skills"}
              value={String(projectStats.totalSkills)}
              delay={90}
            />
          </>
        );
      case "profiles":
        return (
          <StatPill
            icon={Layers}
            label={t(lang, "profiles")}
            value={String(profileStats.count)}
            delay={40}
          />
        );
    }
  }

  const activeIndex = NAV.findIndex((n) => n.id === topTab);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background">
        <Toaster richColors position="bottom-right" />
        <div className="lg:pl-64">
          {/* Desktop sidebar */}
          <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-border/60 bg-sidebar/75 backdrop-blur-2xl lg:flex">
            {/* Brand */}
            <div className="px-5 pb-5 pt-6">
              <div className="group flex items-center gap-3">
                <div className="relative flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-gradient-to-br from-primary/30 via-primary/15 to-primary/5 text-primary shadow-[0_8px_24px_-8px_color-mix(in_oklab,var(--primary)_55%,transparent),inset_0_1px_0_rgb(255_255_255/0.15)] transition-transform duration-300 group-hover:scale-[1.04]">
                  <Terminal size={18} />
                  <span className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-primary shadow-[0_0_8px_color-mix(in_oklab,var(--primary)_80%,transparent)] animate-glow" />
                </div>
                <div className="min-w-0">
                  <div className="display text-sm font-semibold tracking-tight text-gradient">
                    {t(lang, "title")}
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-muted-foreground">
                    {t(lang, "subtitle")}
                  </div>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <div className="flex items-center gap-2 px-6 pb-2">
              <span className="micro-label text-muted-foreground/60">
                {lang === "zh" ? "导航" : "Navigate"}
              </span>
              <span className="h-px flex-1 bg-border/60" />
            </div>
            <nav className="mt-1 flex-1 space-y-1 px-3" aria-label="Primary">
              {NAV.map((item) => {
                const active = topTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTopTab(item.id)}
                    aria-current={active ? "page" : undefined}
                    className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                      active
                        ? "bg-primary/10 text-primary shadow-[inset_0_1px_0_rgb(255_255_255/0.05),0_4px_16px_-8px_color-mix(in_oklab,var(--primary)_40%,transparent)]"
                        : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                    }`}
                  >
                    <span
                      className={`flex size-7 shrink-0 items-center justify-center rounded-lg border transition-all duration-200 ${
                        active
                          ? "border-primary/25 bg-primary/15 text-primary shadow-[0_0_12px_-3px_color-mix(in_oklab,var(--primary)_50%,transparent)]"
                          : "border-border/70 bg-background/40 text-muted-foreground group-hover:border-primary/25 group-hover:text-primary"
                      }`}
                    >
                      <item.icon size={14} />
                    </span>
                    <span className="flex-1 text-left">{t(lang, item.labelKey)}</span>
                    <kbd
                      className={`kbd transition-all duration-200 ${
                        active ? "opacity-80" : "opacity-0 group-hover:opacity-100"
                      }`}
                    >
                      {item.kbd}
                    </kbd>
                    {active && (
                      <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-primary shadow-[0_0_8px_color-mix(in_oklab,var(--primary)_60%,transparent)]" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Agent switcher */}
            <div className="mt-2 px-6 pb-1.5">
              <div className="flex items-center gap-2">
                <span className="micro-label text-muted-foreground/60">{t(lang, "agents")}</span>
                <span className="h-px flex-1 bg-border/60" />
                <button
                  type="button"
                  onClick={() => setAgentDialogOpen(true)}
                  className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
                  aria-label={t(lang, "addAgent")}
                >
                  <Plus size={13} />
                </button>
              </div>
            </div>
            <div className="space-y-1 px-3 pb-3">
              {agents.map((agent) => {
                const active = selectedAgent === agent.id;
                return (
                  <button
                    key={agent.id}
                    type="button"
                    onClick={() => setSelectedAgent(agent.id)}
                    aria-current={active ? "true" : undefined}
                    className={`group relative flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-all duration-200 ${
                      active
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                    }`}
                  >
                    <span
                      className={`flex size-6 shrink-0 items-center justify-center rounded-md border transition-all duration-200 ${
                        active
                          ? "border-primary/25 bg-primary/15 text-primary"
                          : "border-border/70 bg-background/40 text-muted-foreground group-hover:border-primary/25 group-hover:text-primary"
                      }`}
                    >
                      <Terminal size={12} />
                    </span>
                    <span className="flex-1 truncate text-left">{agent.name}</span>
                    {agent.isCustom && (
                      <Badge variant="outline" className="px-1.5 font-code text-[9px]">
                        {t(lang, "customAgent")}
                      </Badge>
                    )}
                    {active && (
                      <span className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-full bg-primary shadow-[0_0_8px_color-mix(in_oklab,var(--primary)_60%,transparent)]" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* System status */}
            <div className="border-t border-border/60 p-3">
              <div className="panel relative overflow-hidden p-3.5">
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent"
                />
                <div className="flex items-center gap-2 text-xs">
                  <span className="relative flex size-2 shrink-0">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-50" />
                    <span className="relative inline-flex size-2 rounded-full bg-success animate-status" />
                  </span>
                  <span className="font-medium">
                    {lang === "zh" ? "本地运行中" : "Running locally"}
                  </span>
                  <span className="ml-auto font-code text-[10px] text-muted-foreground">
                    :3005
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={toggleTheme}
                    aria-label={t(lang, "toggleTheme")}
                    className="gap-1.5"
                  >
                    <Sun
                      size={12}
                      className="rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0"
                    />
                    <Moon
                      size={12}
                      className="absolute rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100"
                    />
                    {theme === "dark" ? "Dark" : "Light"}
                  </Button>
                  <Button size="sm" variant="outline" onClick={toggleLang} className="gap-1.5">
                    <Languages size={12} />
                    {lang === "en" ? "中文" : "EN"}
                  </Button>
                </div>
                <div className="mt-3 border-t border-border/60 pt-2.5 text-center font-code text-[9px] tracking-[0.14em] text-muted-foreground/60 uppercase">
                  Skill Manager v0.1.0
                </div>
              </div>
            </div>
          </aside>

          {/* Mobile header */}
          <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-xl lg:hidden">
            <div className="flex items-center justify-between px-4 pb-2 pt-3">
              <div className="flex items-center gap-2.5">
                <div className="relative flex size-8 items-center justify-center rounded-lg border border-primary/25 bg-gradient-to-br from-primary/25 to-primary/5 text-primary">
                  <Terminal size={15} />
                  <span className="absolute -right-0.5 -top-0.5 size-1.5 rounded-full bg-primary animate-glow" />
                </div>
                <span className="display text-sm font-semibold text-gradient">
                  {t(lang, "title")}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <select
                  value={selectedAgent}
                  onChange={(e) => setSelectedAgent(e.target.value)}
                  className="h-8 max-w-28 rounded-lg border border-border/70 bg-background/60 px-2 text-xs font-medium outline-none focus-visible:border-primary/50"
                  aria-label={t(lang, "agents")}
                >
                  {agents.map((agent) => (
                    <option key={agent.id} value={agent.id}>
                      {agent.name}
                    </option>
                  ))}
                </select>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={toggleTheme}
                  aria-label={t(lang, "toggleTheme")}
                  className="size-8 p-0"
                >
                  <Sun
                    size={14}
                    className="rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0"
                  />
                  <Moon
                    size={14}
                    className="absolute rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100"
                  />
                </Button>
                <Button size="sm" variant="ghost" onClick={toggleLang} className="gap-1">
                  <Languages size={14} />
                  {lang === "en" ? "中文" : "EN"}
                </Button>
              </div>
            </div>
            <nav className="flex gap-1 overflow-x-auto px-3 pb-2" aria-label="Primary">
              {NAV.map((item) => {
                const active = topTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTopTab(item.id)}
                    aria-current={active ? "page" : undefined}
                    className={`flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all duration-200 ${
                      active
                        ? "bg-primary/12 text-primary shadow-[inset_0_1px_0_rgb(255_255_255/0.05)]"
                        : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                    }`}
                  >
                    <item.icon size={13} />
                    {t(lang, item.labelKey)}
                  </button>
                );
              })}
            </nav>
          </header>

          {/* Main content */}
          <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
            <div className="mb-7 hidden items-end justify-between gap-4 lg:flex">
              <div className="animate-fade-up">
                <div className="mb-2 flex items-center gap-2">
                  <span className="micro-label text-primary/80">
                    Skill Console
                  </span>
                  <span className="h-px w-8 bg-gradient-to-r from-primary/50 to-transparent" />
                  <span className="font-code text-[10px] tracking-[0.14em] text-muted-foreground/70">
                    {String(activeIndex + 1).padStart(2, "0")} / 04
                  </span>
                </div>
                <h1 className="display text-3xl font-semibold tracking-tight">
                  {t(lang, PAGE_META[topTab].titleKey)}
                </h1>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {PAGE_META[topTab].desc[lang]}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">{renderStats()}</div>
            </div>

            <div key={topTab} className="animate-tab-in">
              {topTab === "list" && <SkillListTab lang={lang} agentId={selectedAgent} onDataChange={fetchStats} />}
              {topTab === "global" && <GlobalSkillsTab lang={lang} agentId={selectedAgent} onDataChange={fetchStats} />}
              {topTab === "project" && (
                <ProjectSkillsTab lang={lang} agentId={selectedAgent} onDataChange={fetchStats} />
              )}
              {topTab === "profiles" && <ProfilesTab lang={lang} agentId={selectedAgent} onDataChange={fetchStats} />}
            </div>
          </main>
        </div>

        <AgentManagerDialog
          open={agentDialogOpen}
          onOpenChange={setAgentDialogOpen}
          agents={agents}
          lang={lang}
          onAgentsChange={loadAgents}
        />
      </div>
    </ErrorBoundary>
  );
}
