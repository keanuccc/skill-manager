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
import { Badge } from "@/components/ui/badge";
import { type ProjectSkillScheme, type SkillInfo, type Lang } from "@/lib/types";
import { t } from "@/lib/i18n";
import { CheckCircle2, FolderOpen, SkipForward } from "lucide-react";

const TARGET_AGENTS = [
  { id: "claude", name: "Claude Code", dir: ".claude/skills" },
  { id: "codex", name: "Codex", dir: ".codex/skills" },
  { id: "cursor", name: "Cursor", dir: ".cursor/skills" },
];

interface ApplySchemeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  scheme: ProjectSkillScheme | null;
  skills: SkillInfo[];
  lang: Lang;
  onApply: (name: string, targetPath: string, targetAgentId: string) => Promise<{ copied: string[]; skipped: string[]; targetPath: string; targetSkillsDir: string } | null>;
}

export function ApplySchemeDialog({
  open,
  onOpenChange,
  scheme,
  skills,
  lang,
  onApply,
}: ApplySchemeDialogProps) {
  const [targetPath, setTargetPath] = useState("");
  const [targetAgentId, setTargetAgentId] = useState("claude");
  const [applying, setApplying] = useState(false);
  const [result, setResult] = useState<{ copied: string[]; skipped: string[]; targetPath: string; targetSkillsDir: string } | null>(null);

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
      const res = await onApply(scheme.name, targetPath.trim(), targetAgentId);
      if (res) setResult(res);
    } finally {
      setApplying(false);
    }
  }

  if (!scheme) return null;

  const availableCount = scheme.skills.filter((name) => skills.some((s) => s.name === name)).length;
  const missingCount = scheme.skills.length - availableCount;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t(lang, "applyScheme")}</DialogTitle>
          <DialogDescription>{t(lang, "applySchemeDesc")}</DialogDescription>
        </DialogHeader>
        <div className="py-2 space-y-3">
          <div className="rounded-xl border border-border/70 bg-muted/30 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold tracking-tight">{scheme.name}</span>
              <Badge variant="outline" className="font-code">
                {availableCount}/{scheme.skills.length}
              </Badge>
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {lang === "zh"
                ? `将复制 ${availableCount} 个技能到目标项目`
                : `Will copy ${availableCount} skills to the target project`}
            </p>
            {missingCount > 0 && (
              <p className="mt-1 text-xs text-warning">
                {lang === "zh"
                  ? `其中 ${missingCount} 个技能缺失，将被跳过`
                  : `${missingCount} missing skills will be skipped`}
              </p>
            )}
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
          <div>
            <Label htmlFor="target-agent">{t(lang, "targetAgent")}</Label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {TARGET_AGENTS.map((agent) => {
                const active = targetAgentId === agent.id;
                return (
                  <button
                    key={agent.id}
                    type="button"
                    onClick={() => setTargetAgentId(agent.id)}
                    className={`rounded-xl border p-2.5 text-left transition-all duration-200 ${
                      active
                        ? "border-primary/40 bg-primary/[0.06] text-primary"
                        : "border-border/70 text-muted-foreground hover:border-primary/25 hover:bg-primary/[0.03]"
                    }`}
                  >
                    <div className="text-xs font-semibold">{agent.name}</div>
                    <div className="mt-0.5 font-code text-[10px] opacity-70">{agent.dir}</div>
                  </button>
                );
              })}
            </div>
          </div>
          {result && (
            <div className="animate-scale-in rounded-xl border border-border/70 bg-muted/30 p-3.5 space-y-2 text-sm">
              <div className="flex items-center gap-2 font-medium">
                <span className="flex size-6 items-center justify-center rounded-lg border border-success/25 bg-success/10 text-success">
                  <CheckCircle2 size={13} />
                </span>
                {t(lang, "applyResultTitle")}
              </div>
              <div className="flex items-center gap-2 text-success">
                <CheckCircle2 size={14} />
                {result.copied.length} {t(lang, "skillsCopied")}
              </div>
              {result.skipped.length > 0 && (
                <div className="flex items-center gap-2 text-warning">
                  <SkipForward size={14} />
                  {result.skipped.length} {t(lang, "skillsSkipped")}
                </div>
              )}
              <div className="flex items-center gap-1.5 pt-1 font-code text-[11px] text-muted-foreground">
                <FolderOpen size={12} />
                {result.targetSkillsDir}
              </div>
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
