"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RefreshCw, AlertTriangle } from "lucide-react";
import { type Lang } from "@/lib/types";
import { t, tf } from "@/lib/i18n";

interface MarketplaceStatsBarProps {
  totalSkills: number;
  installedSkills: number;
  totalSources: number;
  successfulSources: number;
  lastFetchedAt: number | null;
  onRefresh: () => void;
  isRefreshing: boolean;
  hasErrors: boolean;
  lang: Lang;
}

export function MarketplaceStatsBar({
  totalSkills,
  installedSkills,
  totalSources,
  successfulSources,
  lastFetchedAt,
  onRefresh,
  isRefreshing,
  hasErrors,
  lang,
}: MarketplaceStatsBarProps) {
  const minutesAgo = lastFetchedAt
    ? Math.max(1, Math.round((Date.now() - lastFetchedAt) / 60000))
    : null;

  return (
    <div className="flex items-center gap-3 flex-wrap text-xs text-muted-foreground">
      <span className="font-medium">
        {tf(lang, "totalSkillsAcross", totalSkills, successfulSources)}
      </span>
      {installedSkills > 0 && (
        <Badge variant="secondary" className="text-xs">
          {tf(lang, "installedCount", installedSkills)}
        </Badge>
      )}
      {hasErrors && (
        <Badge variant="destructive" className="text-xs gap-1">
          <AlertTriangle size={10} />
          {t(lang, "sourceFetchError")}
        </Badge>
      )}
      {minutesAgo !== null && (
        <span>{tf(lang, "updatedMinutesAgo", minutesAgo)}</span>
      )}
      <Button
        size="sm"
        variant="ghost"
        className="h-6 text-xs gap-1 ml-auto"
        onClick={onRefresh}
        disabled={isRefreshing}
      >
        <RefreshCw size={10} className={isRefreshing ? "animate-spin" : ""} />
        {isRefreshing ? t(lang, "refreshing") : t(lang, "refreshData")}
      </Button>
    </div>
  );
}
