"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { FileText, Cpu } from "lucide-react";
import { type SkillInfo, type Lang } from "@/lib/types";
import { t } from "@/lib/i18n";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface SkillContentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  skill: SkillInfo | null;
  agentId: string;
  lang: Lang;
}

export function SkillContentDialog({ open, onOpenChange, skill, agentId, lang }: SkillContentDialogProps) {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open || !skill) return;
    fetch(`/api/skills?agent=${agentId}&name=${encodeURIComponent(skill.name)}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load skill content");
        return res.json();
      })
      .then((data) => {
        setContent(data.content || "");
        setLoading(false);
      })
      .catch(() => {
        setError(lang === "zh" ? "加载失败" : "Failed to load content");
        setLoading(false);
      });
  }, [open, skill, agentId, lang]);

  if (!skill) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg border border-primary/25 bg-gradient-to-br from-primary/25 to-primary/5 text-primary shadow-[0_0_14px_-5px_color-mix(in_oklab,var(--primary)_45%,transparent)]">
              <FileText size={15} />
            </span>
            <span className="truncate">{skill.name}</span>
          </DialogTitle>
          <div className="flex items-center gap-2 pl-10">
            <Badge variant="outline" className="font-code text-[11px] tabular-nums">
              <Cpu size={10} className="mr-1" />
              ~{skill.estimatedTokens.toLocaleString()} {t(lang, "tokens")}
            </Badge>
            {skill.description && (
              <span className="text-xs text-muted-foreground">{skill.description}</span>
            )}
          </div>
        </DialogHeader>
        <div className="flex-1 overflow-y-auto mt-2">
          {loading ? (
            <div className="flex items-center justify-center py-10 text-muted-foreground">
              <Cpu className="animate-spin mr-2" size={16} />
              {lang === "zh" ? "加载中..." : "Loading..."}
            </div>
          ) : error ? (
            <div className="flex items-center justify-center py-10 text-destructive text-sm">
              {error}
            </div>
          ) : (
            <div className="markdown-content panel p-5 text-sm leading-relaxed">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {content}
              </ReactMarkdown>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
