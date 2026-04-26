"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { type ProjectSkillScheme, type Lang } from "@/lib/types";
import { t } from "@/lib/i18n";

interface ApplySchemeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  scheme: ProjectSkillScheme | null;
  lang: Lang;
  onApply: (name: string, targetPath: string) => Promise<{ copied: string[]; skipped: string[]; targetPath: string } | null>;
}

export function ApplySchemeDialog({
  open,
  onOpenChange,
  scheme,
  lang,
  onApply,
}: ApplySchemeDialogProps) {
  const [targetPath, setTargetPath] = useState("");
  const [applying, setApplying] = useState(false);
  const [result, setResult] = useState<{ copied: string[]; skipped: string[]; targetPath: string } | null>(null);

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen && scheme) {
      setTargetPath(scheme.targetPath || "");
      setResult(null);
    }
    onOpenChange(nextOpen);
  }

  async function handleApply() {
    if (!scheme || !targetPath.trim()) return;
    setApplying(true);
    try {
      const res = await onApply(scheme.name, targetPath.trim());
      if (res) setResult(res);
    } finally {
      setApplying(false);
    }
  }

  if (!scheme) return null;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t(lang, "applyScheme")}</DialogTitle>
          <DialogDescription>{t(lang, "applySchemeDesc")}</DialogDescription>
        </DialogHeader>
        <div className="py-2 space-y-3">
          <div className="text-sm">
            <span className="font-medium">{scheme.name}</span>
            <span className="text-muted-foreground ml-2">
              ({scheme.skills.length} {lang === "zh" ? "个技能" : "skills"})
            </span>
          </div>
          <div>
            <Label htmlFor="target-path">{t(lang, "targetProjectPath")}</Label>
            <Input
              id="target-path"
              value={targetPath}
              onChange={(e) => setTargetPath(e.target.value)}
              placeholder={t(lang, "targetPathPlaceholder")}
              className="mt-2"
              onKeyDown={(e) => e.key === "Enter" && !applying && handleApply()}
            />
          </div>
          {result && (
            <div className="rounded-lg border p-3 space-y-1 text-sm">
              <div className="font-medium">{t(lang, "applyResultTitle")}</div>
              <div className="text-green-600 dark:text-green-400">
                {result.copied.length} {t(lang, "skillsCopied")}
              </div>
              {result.skipped.length > 0 && (
                <div className="text-orange-600 dark:text-orange-400">
                  {result.skipped.length} {t(lang, "skillsSkipped")}
                </div>
              )}
              <div className="text-xs text-muted-foreground mt-1">{result.targetPath}/.claude/skills/</div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button onClick={handleApply} disabled={!targetPath.trim() || applying}>
            {applying
              ? (lang === "zh" ? "应用中..." : "Applying...")
              : t(lang, "applyToProject")
            }
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
