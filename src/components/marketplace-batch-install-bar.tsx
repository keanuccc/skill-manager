"use client";

import { Button } from "@/components/ui/button";
import { Download, X } from "lucide-react";
import { type Lang } from "@/lib/types";
import { t } from "@/lib/i18n";

interface MarketplaceBatchInstallBarProps {
  selectedCount: number;
  onInstall: () => void;
  onClear: () => void;
  installing: boolean;
  lang: Lang;
}

export function MarketplaceBatchInstallBar({
  selectedCount,
  onInstall,
  onClear,
  installing,
  lang,
}: MarketplaceBatchInstallBarProps) {
  if (selectedCount === 0) return null;

  return (
    <div className="sticky bottom-0 left-0 right-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-t py-3 px-4 flex items-center justify-between z-50">
      <span className="text-sm text-muted-foreground">
        {lang === "zh" ? `已选择 ${selectedCount} 个技能` : `${selectedCount} skill(s) selected`}
      </span>
      <div className="flex items-center gap-2">
        <Button size="sm" variant="outline" className="h-8 text-xs gap-1" onClick={onClear}>
          <X size={12} />
          {t(lang, "clearSelection")}
        </Button>
        <Button
          size="sm"
          className="h-8 text-xs gap-1"
          onClick={onInstall}
          disabled={installing}
        >
          <Download size={12} />
          {installing
            ? (lang === "zh" ? "安装中..." : "Installing...")
            : `${t(lang, "batchInstall")} (${selectedCount})`}
        </Button>
      </div>
    </div>
  );
}
