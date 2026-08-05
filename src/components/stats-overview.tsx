"use client";

import { useEffect, useRef, useState } from "react";
import { type SkillInfo, type CategoriesConfig, type Lang } from "@/lib/types";
import { t } from "@/lib/i18n";
import { Layers, Power, PowerOff, Cpu, Globe, ArrowUpRight } from "lucide-react";

interface StatsOverviewProps {
  skills: SkillInfo[];
  categoriesConfig: CategoriesConfig;
  lang: Lang;
}

const toneTile: Record<string, string> = {
  primary: "border-primary/25 bg-primary/10 text-primary shadow-[0_0_14px_-5px_color-mix(in_oklab,var(--primary)_50%,transparent)]",
  success: "border-success/25 bg-success/10 text-success shadow-[0_0_14px_-5px_color-mix(in_oklab,var(--success)_50%,transparent)]",
  warning: "border-warning/25 bg-warning/10 text-warning shadow-[0_0_14px_-5px_color-mix(in_oklab,var(--warning)_50%,transparent)]",
  neutral: "border-border/70 bg-muted/40 text-muted-foreground",
};

function useCountUp(target: number, duration = 720) {
  const [value, setValue] = useState(0);
  const fromRef = useRef(0);

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const raf = requestAnimationFrame(() => {
        setValue(target);
        fromRef.current = target;
      });
      return () => cancelAnimationFrame(raf);
    }
    const from = fromRef.current;
    if (from === target) return;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const next = Math.round(from + (target - from) * eased);
      setValue(next);
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        fromRef.current = target;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return value;
}

function AnimatedNumber({ value, className }: { value: number; className?: string }) {
  const animated = useCountUp(value);
  return <span className={className}>{animated.toLocaleString()}</span>;
}

export function StatsOverview({ skills, categoriesConfig, lang }: StatsOverviewProps) {
  const enabled = skills.filter((s) => s.enabled);
  const disabled = skills.filter((s) => !s.enabled);
  const global = skills.filter((s) => s.isGlobal);
  const totalTokens = enabled.reduce((sum, s) => sum + s.estimatedTokens, 0);

  const sortedCategories = [...categoriesConfig.categories].sort((a, b) => a.order - b.order);
  const categoryData = sortedCategories
    .map((cat) => {
      const catSkills = skills.filter((s) => s.categoryId === cat.id);
      const catEnabled = catSkills.filter((s) => s.enabled);
      return {
        id: cat.id,
        name: cat.name,
        count: catSkills.length,
        enabled: catEnabled.length,
        tokens: catEnabled.reduce((sum, s) => sum + s.estimatedTokens, 0),
      };
    })
    .filter((d) => d.count > 0);

  const maxCount = Math.max(...categoryData.map((d) => d.count), 1);
  const totalCount = skills.length || 1;

  const cards = [
    {
      key: "total",
      label: lang === "zh" ? "总技能" : "Total",
      value: skills.length,
      caption:
        lang === "zh"
          ? "已安装技能总数"
          : "installed skills",
      icon: Layers,
      tone: "primary",
    },
    {
      key: "enabled",
      label: lang === "zh" ? "已启用" : "Enabled",
      value: enabled.length,
      caption:
        skills.length > 0
          ? `${Math.round((enabled.length / skills.length) * 100)}% ${lang === "zh" ? "可用" : "active"}`
          : "—",
      icon: Power,
      tone: "success",
    },
    {
      key: "disabled",
      label: lang === "zh" ? "已禁用" : "Disabled",
      value: disabled.length,
      caption:
        skills.length > 0
          ? `${Math.round((disabled.length / skills.length) * 100)}% ${lang === "zh" ? "休眠" : "dormant"}`
          : "—",
      icon: PowerOff,
      tone: "warning",
    },
    {
      key: "tokens",
      label: t(lang, "tokens"),
      value: totalTokens,
      caption:
        enabled.length > 0
          ? `≈ ${Math.round(totalTokens / enabled.length).toLocaleString()} ${lang === "zh" ? "每项" : "/ skill"}`
          : "—",
      icon: Cpu,
      tone: "neutral",
    },
  ];

  const CIRC = 2 * Math.PI * 34;
  const segments = categoryData.reduce<{
    seg: Array<(typeof categoryData)[number] & { pct: number; offset: number }>;
    offset: number;
  }>(
    (acc, d) => {
      const pct = (d.count / totalCount) * 100;
      const seg = { ...d, pct, offset: (acc.offset / 100) * CIRC };
      return {
        seg: [...acc.seg, seg],
        offset: acc.offset + (pct / 100) * CIRC,
      };
    },
    { seg: [], offset: 0 }
  ).seg;

  return (
    <div className="space-y-4">
      {/* Summary stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((card, i) => (
          <div
            key={card.key}
            className={`group panel relative overflow-hidden p-4 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-glow anim-delay-${Math.min(i + 1, 6)} animate-fade-up`}
          >
            <span
              aria-hidden
              className="sheen pointer-events-none absolute inset-0"
            />
            <span
              aria-hidden
              className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />
            <div className="relative flex items-center gap-2.5">
              <span
                className={`flex size-9 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-105 ${toneTile[card.tone]}`}
              >
                <card.icon size={15} />
              </span>
              <span className="micro-label text-muted-foreground/70">{card.label}</span>
            </div>
            <div className="relative mt-3 font-code text-2xl font-semibold tracking-tight tabular-nums">
              <AnimatedNumber value={card.value} />
            </div>
            <div className="relative mt-1 text-[11px] text-muted-foreground/70">
              {card.caption}
            </div>
          </div>
        ))}
      </div>

      {/* Category distribution */}
      {categoryData.length > 0 && (
        <div className="panel animate-fade-up anim-delay-2 p-4">
          <div className="mb-4 flex items-center justify-between">
            <div className="micro-label text-muted-foreground">
              {lang === "zh" ? "分类分布" : "Category Distribution"}
            </div>
            <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-success/80 shadow-[0_0_6px_color-mix(in_oklab,var(--success)_50%,transparent)]" />
                {lang === "zh" ? "启用" : "On"}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-muted-foreground/40" />
                {lang === "zh" ? "禁用" : "Off"}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            {/* Donut */}
            <div className="relative mx-auto size-32 shrink-0 sm:mx-0">
              <svg viewBox="0 0 80 80" className="size-32 -rotate-90">
                <circle
                  cx="40"
                  cy="40"
                  r="34"
                  fill="none"
                  strokeWidth="11"
                  className="stroke-muted/40"
                />
                {segments.map((d, i) => (
                  <circle
                    key={d.id}
                    cx="40"
                    cy="40"
                    r="34"
                    fill="none"
                    strokeWidth="11"
                    strokeLinecap="butt"
                    style={
                      {
                        "--seg": ((d.pct / 100) * CIRC).toFixed(2),
                        stroke: `var(--chart-${(i % 5) + 1})`,
                        strokeDashoffset: -d.offset,
                        animationDelay: `${180 + i * 90}ms`,
                      } as React.CSSProperties
                    }
                    className="animate-donut-seg opacity-90"
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-code text-lg font-semibold tabular-nums">
                  {skills.length}
                </span>
                <span className="text-[10px] text-muted-foreground">
                  {lang === "zh" ? "技能" : "skills"}
                </span>
              </div>
            </div>

            {/* Legend */}
            <div className="min-w-0 flex-1 space-y-2">
              {segments.map((d, i) => {
                const pct = Math.round((d.count / skills.length) * 100);
                return (
                  <div key={d.id} className="group flex items-center gap-3">
                    <span
                      className="size-2 shrink-0 rounded-full"
                      style={{ background: `var(--chart-${(i % 5) + 1})` }}
                    />
                    <div className="w-20 truncate text-right text-xs text-muted-foreground">
                      {d.name}
                    </div>
                    <div className="flex h-2 flex-1 items-center gap-0.5 overflow-hidden rounded-full bg-muted/40">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-success/90 to-success/60 transition-all duration-500"
                        style={{ width: `${(d.enabled / maxCount) * 100}%` }}
                      />
                      {d.count - d.enabled > 0 && (
                        <div
                          className="h-full rounded-full bg-muted-foreground/25 transition-all duration-500"
                          style={{ width: `${((d.count - d.enabled) / maxCount) * 100}%` }}
                        />
                      )}
                    </div>
                    <div className="w-24 text-right font-code text-[11px] text-muted-foreground tabular-nums">
                      {d.enabled}/{d.count} · {pct}%
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Global skills */}
      {global.length > 0 && (
        <div className="group relative flex items-center gap-3 overflow-hidden rounded-2xl border border-primary/20 bg-primary/[0.04] p-3.5 transition-all duration-300 hover:border-primary/40 hover:bg-primary/[0.07] hover:shadow-[0_10px_30px_-12px_color-mix(in_oklab,var(--primary)_45%,transparent)]">
          <span
            aria-hidden
            className="absolute inset-y-0 left-0 w-[3px] bg-gradient-to-b from-primary via-primary/60 to-transparent shadow-[0_0_12px_color-mix(in_oklab,var(--primary)_50%,transparent)]"
          />
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary shadow-[0_0_14px_-5px_color-mix(in_oklab,var(--primary)_50%,transparent)]">
            <Globe size={15} />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold tracking-tight">{t(lang, "globalSkills")}</div>
            <div className="text-xs text-muted-foreground">
              {global.length} {lang === "zh" ? "个全局技能" : "global skills"}
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2 font-code text-xs text-muted-foreground tabular-nums">
            ~{global.reduce((sum, s) => sum + s.estimatedTokens, 0).toLocaleString()} {t(lang, "tokens")}
            <ArrowUpRight
              size={13}
              className="text-primary opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100"
            />
          </div>
        </div>
      )}
    </div>
  );
}
