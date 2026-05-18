"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { type Lang } from "@/lib/types";
import { t, tf } from "@/lib/i18n";
import { toast } from "sonner";
import { Upload, Link, FileText } from "lucide-react";

interface FileUrlImportPanelProps {
  lang: Lang;
  onImportComplete: () => void;
}

export function FileUrlImportPanel({ lang, onImportComplete }: FileUrlImportPanelProps) {
  const [mode, setMode] = useState<"file" | "url">("file");
  const [skillName, setSkillName] = useState("");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [overwrite, setOverwrite] = useState(false);
  const [importing, setImporting] = useState(false);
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
        res = await fetch("/api/skills/import", { method: "POST", body: formData });
      } else {
        res = await fetch("/api/skills/import", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: url.trim(), skillName: skillName.trim(), overwrite }),
        });
      }

      const result = await res.json();
      if (result.success) {
        toast.success(result.overwritten
          ? tf(lang, "toastSkillOverwritten", result.skillName)
          : tf(lang, "toastSkillImported", result.skillName));
        onImportComplete();
        setSkillName("");
        setUrl("");
        setFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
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
    <div className="space-y-4">
      {/* Mode toggle */}
      <div className="flex gap-2">
        <Button
          size="sm"
          variant={mode === "file" ? "default" : "outline"}
          onClick={() => setMode("file")}
          className="gap-1.5"
        >
          <FileText size={14} />
          {t(lang, "importFromFile")}
        </Button>
        <Button
          size="sm"
          variant={mode === "url" ? "default" : "outline"}
          onClick={() => setMode("url")}
          className="gap-1.5"
        >
          <Link size={14} />
          {t(lang, "importFromUrl")}
        </Button>
      </div>

      {/* Skill name */}
      <div>
        <Label htmlFor="import-skill-name">{t(lang, "skillName")}</Label>
        <Input
          id="import-skill-name"
          value={skillName}
          onChange={(e) => setSkillName(e.target.value)}
          placeholder={t(lang, "skillNamePlaceholder")}
          className="mt-1.5"
        />
      </div>

      {/* File or URL input */}
      {mode === "file" ? (
        <div>
          <Label>{t(lang, "selectFile")}</Label>
          <input
            ref={fileInputRef}
            type="file"
            accept=".md,.markdown,.txt"
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            variant="outline"
            className="w-full mt-1.5 justify-start text-muted-foreground"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={14} className="mr-2" />
            {file ? file.name : t(lang, "selectFile") + " (.md)"}
          </Button>
        </div>
      ) : (
        <div>
          <Label htmlFor="import-url">URL</Label>
          <Input
            id="import-url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder={t(lang, "urlPlaceholder")}
            className="mt-1.5"
          />
        </div>
      )}

      {/* Overwrite checkbox */}
      <div className="flex items-center gap-1.5">
        <Checkbox
          id="overwrite-fu"
          checked={overwrite}
          onCheckedChange={(v) => setOverwrite(v === true)}
        />
        <Label htmlFor="overwrite-fu" className="text-sm text-muted-foreground cursor-pointer">
          {t(lang, "overwriteExisting")}
        </Label>
      </div>

      {/* Import button */}
      <Button onClick={handleImport} disabled={!canImport || importing} className="w-full">
        {importing ? t(lang, "importing") : t(lang, "import")}
      </Button>
    </div>
  );
}
