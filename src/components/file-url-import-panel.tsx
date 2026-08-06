"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { type Lang } from "@/lib/types";
import { t, tf } from "@/lib/i18n";
import { toast } from "sonner";
import { Upload, Link, FileText, Check } from "lucide-react";

interface FileUrlImportPanelProps {
  lang: Lang;
  agentId: string;
  onImportComplete: () => void;
}

export function FileUrlImportPanel({ lang, agentId, onImportComplete }: FileUrlImportPanelProps) {
  const [mode, setMode] = useState<"file" | "url">("file");
  const [skillName, setSkillName] = useState("");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [overwrite, setOverwrite] = useState(false);
  const [importing, setImporting] = useState(false);
  const [imported, setImported] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      if (!skillName) {
        const name = f.name.replace(/\.md$/i, "");
        setSkillName(name);
      }
    }
  }

  async function handleImport() {
    if (!skillName.trim()) return;
    if (mode === "file" && !file) return;
    if (mode === "url" && !url.trim()) return;

    setImporting(true);
    try {
      let res: Response;
      if (mode === "file") {
        const formData = new FormData();
        formData.append("file", file!);
        formData.append("skillName", skillName.trim());
        formData.append("overwrite", String(overwrite));
        formData.append("agent", agentId);
        res = await fetch("/api/skills/import", { method: "POST", body: formData });
      } else {
        res = await fetch("/api/skills/import", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: url.trim(), skillName: skillName.trim(), overwrite, agent: agentId }),
        });
      }

      const result = await res.json();
      if (result.success) {
        toast.success(result.overwritten
          ? tf(lang, "toastSkillOverwritten", result.skillName)
          : tf(lang, "toastSkillImported", result.skillName));
        onImportComplete();
        setImported(true);
        setTimeout(() => {
          setSkillName("");
          setUrl("");
          setFile(null);
          setImported(false);
          if (fileInputRef.current) fileInputRef.current.value = "";
        }, 1500);
      } else {
        if (result.error === "already exists") {
          toast.error(tf(lang, "toastSkillAlreadyExists", skillName));
        } else {
          toast.error(tf(lang, "toastSkillImportFailed", skillName, result.error));
        }
      }
    } catch {
      toast.error(tf(lang, "toastSkillImportFailed", skillName, "Network error"));
    } finally {
      setImporting(false);
    }
  }

  const canImport = skillName.trim() && (mode === "file" ? file : url.trim());

  return (
    <div className="space-y-5">
      {/* Mode toggle */}
      <div className="grid grid-cols-2 gap-2">
        <button
          aria-pressed={mode === "file"}
          onClick={() => setMode("file")}
          className={`group flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-medium transition-all duration-200 ${
            mode === "file"
              ? "border-primary/40 bg-primary/[0.07] text-primary shadow-[inset_0_1px_0_rgb(255_255_255/0.05),0_0_0_1px_color-mix(in_oklab,var(--primary)_15%,transparent)]"
              : "border-border/70 text-muted-foreground hover:border-primary/25 hover:bg-primary/[0.03] hover:text-foreground"
          }`}
        >
          <span className={`flex size-6 items-center justify-center rounded-md transition-colors ${
            mode === "file" ? "bg-primary/15 text-primary" : "bg-muted/50 text-muted-foreground group-hover:text-primary"
          }`}>
            <FileText size={14} />
          </span>
          {t(lang, "importFromFile")}
        </button>
        <button
          aria-pressed={mode === "url"}
          onClick={() => setMode("url")}
          className={`group flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-medium transition-all duration-200 ${
            mode === "url"
              ? "border-primary/40 bg-primary/[0.07] text-primary shadow-[inset_0_1px_0_rgb(255_255_255/0.05),0_0_0_1px_color-mix(in_oklab,var(--primary)_15%,transparent)]"
              : "border-border/70 text-muted-foreground hover:border-primary/25 hover:bg-primary/[0.03] hover:text-foreground"
          }`}
        >
          <span className={`flex size-6 items-center justify-center rounded-md transition-colors ${
            mode === "url" ? "bg-primary/15 text-primary" : "bg-muted/50 text-muted-foreground group-hover:text-primary"
          }`}>
            <Link size={14} />
          </span>
          {t(lang, "importFromUrl")}
        </button>
      </div>

      {/* Skill name */}
      <div className="space-y-1.5">
        <Label htmlFor="import-skill-name" className="text-sm">{t(lang, "skillName")}</Label>
        <Input
          id="import-skill-name"
          value={skillName}
          onChange={(e) => setSkillName(e.target.value)}
          placeholder={t(lang, "skillNamePlaceholder")}
        />
      </div>

      {/* File or URL input */}
      {mode === "file" ? (
        <div className="space-y-1.5">
          <Label className="text-sm">{t(lang, "selectFile")}</Label>
          <input
            ref={fileInputRef}
            type="file"
            accept=".md,.markdown,.txt"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className={`flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed p-5 text-sm transition-all duration-200 ${
              file
                ? "border-primary/35 bg-primary/5 text-primary shadow-[inset_0_1px_0_rgb(255_255_255/0.04)]"
                : "border-muted-foreground/20 text-muted-foreground hover:-translate-y-px hover:border-primary/35 hover:bg-primary/[0.03] hover:shadow-elevation"
            }`}
          >
            {file ? (
              <>
                <FileText size={20} />
                <span className="font-medium">{file.name}</span>
                <span className="text-xs text-muted-foreground">
                  {(file.size / 1024).toFixed(1)} KB
                </span>
              </>
            ) : (
              <>
                <Upload size={20} />
                <span>{t(lang, "selectFile")} (.md)</span>
              </>
            )}
          </button>
        </div>
      ) : (
        <div className="space-y-1.5">
          <Label htmlFor="import-url" className="text-sm">URL</Label>
          <Input
            id="import-url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder={t(lang, "urlPlaceholder")}
          />
          <p className="text-xs text-muted-foreground">
            {lang === "zh"
              ? "支持 GitHub Raw URL 等直接链接到 .md 文件的地址"
              : "Supports direct links to .md files, e.g. GitHub Raw URLs"}
          </p>
        </div>
      )}

      {/* Overwrite checkbox */}
      <label className="flex items-center gap-2 cursor-pointer select-none">
        <Checkbox
          checked={overwrite}
          onCheckedChange={(v) => setOverwrite(v === true)}
        />
        <span className="text-sm text-muted-foreground">{t(lang, "overwriteExisting")}</span>
      </label>

      {/* Import button */}
      <Button
        onClick={handleImport}
        disabled={!canImport || importing || imported}
        className="w-full"
        size="lg"
      >
        {imported ? (
          <>
            <Check size={16} className="mr-1.5" />
            {lang === "zh" ? "导入成功" : "Imported"}
          </>
        ) : importing ? (
          t(lang, "importing")
        ) : (
          t(lang, "import")
        )}
      </Button>
    </div>
  );
}
