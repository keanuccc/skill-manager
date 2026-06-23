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
  lang: Lang;
}

export function SkillContentDialog({ open, onOpenChange, skill, lang }: SkillContentDialogProps) {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open && skill) {
      setLoading(true);
      setContent("");
      setError("");
      fetch(`/api/skills?name=${encodeURIComponent(skill.name)}`)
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
    }
  }, [open, skill, lang]);

  if (!skill) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText size={18} />
            {skill.name}
          </DialogTitle>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="outline" className="text-xs">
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
            <div className="markdown-content text-sm leading-relaxed bg-muted/50 rounded-lg p-4">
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
