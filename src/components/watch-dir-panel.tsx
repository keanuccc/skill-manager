"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { type Lang, type WatchDir, type DiscoveredSkill } from "@/lib/types";
import { t, tf, getSkillDescription } from "@/lib/i18n";
import { toast } from "sonner";
import { Plus, Trash2, RefreshCw, Download, FolderSearch, FolderOpen, Check } from "lucide-react";

interface ScanResult {
  watchDir: WatchDir;
  skills: DiscoveredSkill[];
}

interface WatchDirPanelProps {
  lang: Lang;
  onImportComplete: () => void;
}

export function WatchDirPanel({ lang, onImportComplete }: WatchDirPanelProps) {
  const [watchDirs, setWatchDirs] = useState<WatchDir[]>([]);
  const [scanResults, setScanResults] = useState<ScanResult[]>([]);
  const [newPath, setNewPath] = useState("");
  const [newLabel, setNewLabel] = useState("");
  const [scanning, setScanning] = useState(false);
  const [overwrite, setOverwrite] = useState(false);
  const [importingNames, setImportingNames] = useState<Set<string>>(new Set());
  const pathInputRef = useRef<HTMLInputElement>(null);

  const fetchWatchDirs = useCallback(async () => {
    try {
      const res = await fetch("/api/watch-dirs");
      if (!res.ok) return;
      setWatchDirs(await res.json());
    } catch {
      toast.error(t(lang, "loadFailed"));
    }
  }, [lang]);

  const scanAll = useCallback(async () => {
    setScanning(true);
    try {
      const res = await fetch("/api/watch-dirs/scan", { method: "POST" });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Scan failed" }));
        toast.error(err.error || "Scan failed");
        setScanResults([]);
        return;
      }
      const data = await res.json();
      if (data.error) {
        toast.error(data.error);
        setScanResults([]);
      } else {
        setScanResults(data);
      }
    } finally {
      setScanning(false);
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      void fetchWatchDirs().then(() => scanAll());
    }, 0);
    return () => clearTimeout(id);
  }, [fetchWatchDirs, scanAll]);

  async function handleAddDir() {
    if (!newPath.trim()) return;
    try {
      const res = await fetch("/api/watch-dirs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: newPath.trim(), label: newLabel.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error);
        return;
      }
      toast.success(tf(lang, "toastWatchDirAdded", data.label));
      setNewPath("");
      setNewLabel("");
      await fetchWatchDirs();
      await scanAll();
    } catch {
      toast.error("Failed to add directory");
    }
  }

  async function handleRemoveDir(dirPath: string, label: string) {
    await fetch("/api/watch-dirs", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: dirPath }),
    });
    toast.success(tf(lang, "toastWatchDirRemoved", label));
    await fetchWatchDirs();
    setScanResults((prev) => prev.filter((r) => r.watchDir.path !== dirPath));
  }

  async function handleScanDir(dirPath: string) {
    setScanning(true);
    try {
      const res = await fetch("/api/watch-dirs/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: dirPath }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Scan failed" }));
        toast.error(err.error || "Scan failed");
        return;
      }
      const data = await res.json();
      if (data.error) {
        toast.error(data.error);
        return;
      }
      const skills: DiscoveredSkill[] = data[0]?.skills || data.skills || [];
      setScanResults((prev) => {
        const filtered = prev.filter((r) => r.watchDir.path !== dirPath);
        const wd = watchDirs.find((d) => d.path === dirPath);
        if (wd) filtered.push({ watchDir: wd, skills });
        return filtered;
      });
      await fetchWatchDirs();
    } finally {
      setScanning(false);
    }
  }

  async function handleImport(skill: DiscoveredSkill) {
    setImportingNames((prev) => new Set(prev).add(skill.name));
    try {
      const res = await fetch("/api/watch-dirs/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceDir: skill.sourceDir,
          skillName: skill.name,
          overwrite: overwrite || skill.alreadyInstalled,
        }),
      });
      const result = await res.json();
      if (result.success) {
        toast.success(result.overwritten
          ? tf(lang, "toastSkillOverwritten", result.skillName)
          : tf(lang, "toastSkillImported", result.skillName));
        onImportComplete();
        setScanResults((prev) =>
          prev.map((r) => ({
            ...r,
            skills: r.skills.map((s) =>
              s.name === skill.name ? { ...s, alreadyInstalled: true } : s
            ),
          }))
        );
      } else {
        if (result.error === "already exists") {
          toast.error(tf(lang, "toastSkillAlreadyExists", skill.name));
        } else {
          toast.error(tf(lang, "toastSkillImportFailed", skill.name, result.error));
        }
      }
    } finally {
      setImportingNames((prev) => {
        const next = new Set(prev);
        next.delete(skill.name);
        return next;
      });
    }
  }

  async function handleImportAll() {
    const importable = scanResults.flatMap((r) => r.skills).filter((s) => !s.alreadyInstalled);
    if (importable.length === 0) return;
    let done = 0;
    for (const skill of importable) {
      await handleImport(skill);
      done++;
    }
    toast.success(tf(lang, "importProgress", done, importable.length));
  }

  const allDiscovered = scanResults.flatMap((r) => r.skills);
  const importableCount = allDiscovered.filter((s) => !s.alreadyInstalled).length;

  return (
    <div className="space-y-5">
      {/* Add directory form */}
      <div className="rounded-lg border bg-muted/30 p-3 space-y-2">
        <div className="text-sm font-medium flex items-center gap-1.5">
          <Plus size={14} />
          {t(lang, "addWatchDir")}
        </div>
        <div className="flex gap-2">
          <Input
            ref={pathInputRef}
            value={newPath}
            onChange={(e) => setNewPath(e.target.value)}
            placeholder={t(lang, "watchDirPathPlaceholder")}
            className="flex-1 text-sm"
            onKeyDown={(e) => e.key === "Enter" && handleAddDir()}
          />
          <Input
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder={t(lang, "watchDirLabelPlaceholder")}
            className="w-32 text-sm"
            onKeyDown={(e) => e.key === "Enter" && handleAddDir()}
          />
          <Button size="sm" onClick={handleAddDir} disabled={!newPath.trim()} className="shrink-0">
            <Plus size={14} className="mr-1" />
            {t(lang, "addWatchDir")}
          </Button>
        </div>
      </div>

      {/* Watch directories list */}
      {watchDirs.length === 0 ? (
        <div className="text-sm text-muted-foreground text-center py-8">
          <FolderSearch size={40} className="mx-auto mb-3 opacity-30" />
          <div>{t(lang, "noWatchDirs")}</div>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            {lang === "zh" ? "已添加的目录" : "Added Directories"} ({watchDirs.length})
          </div>
          {watchDirs.map((wd) => (
            <div key={wd.path} className="flex items-center gap-3 rounded-lg border p-3 text-sm hover:bg-muted/30 transition-colors">
              <FolderOpen size={16} className="text-muted-foreground shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">{wd.label}</div>
                <div className="text-xs text-muted-foreground truncate font-mono">{wd.path}</div>
                {wd.lastScanned && (
                  <div className="text-xs text-muted-foreground/70 mt-0.5">
                    {t(lang, "lastScanned")}: {new Date(wd.lastScanned).toLocaleString()}
                  </div>
                )}
              </div>
              <Button size="sm" variant="ghost" onClick={() => handleScanDir(wd.path)} disabled={scanning} className="shrink-0 h-8 w-8 p-0" aria-label={t(lang, "scan")}>
                <RefreshCw size={14} className={scanning ? "animate-spin" : ""} />
              </Button>
              <Button size="sm" variant="ghost" onClick={() => handleRemoveDir(wd.path, wd.label)} className="shrink-0 h-8 w-8 p-0 text-muted-foreground hover:text-destructive" aria-label={t(lang, "removeWatchDir")}>
                <Trash2 size={14} />
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Discovered skills */}
      {watchDirs.length > 0 && (
        <>
          <Separator />
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                {t(lang, "discoveredSkills")}
                {allDiscovered.length > 0 && (
                  <span className="ml-1.5 font-normal">
                    ({tf(lang, "discoveredCount", allDiscovered.length)})
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3">
                {importableCount > 0 && (
                  <Button size="sm" variant="outline" onClick={handleImportAll} className="h-7 text-xs">
                    <Download size={12} className="mr-1" />
                    {t(lang, "importAll")} ({importableCount})
                  </Button>
                )}
                <label className="flex items-center gap-1.5 cursor-pointer select-none">
                  <Checkbox
                    checked={overwrite}
                    onCheckedChange={(v) => setOverwrite(v === true)}
                  />
                  <span className="text-xs text-muted-foreground">{t(lang, "overwriteExisting")}</span>
                </label>
              </div>
            </div>

            {scanning && allDiscovered.length === 0 ? (
              <div className="text-sm text-muted-foreground text-center py-6">
                <RefreshCw size={20} className="mx-auto mb-2 animate-spin opacity-40" />
                {t(lang, "scanning")}
              </div>
            ) : allDiscovered.length === 0 ? (
              <div className="text-sm text-muted-foreground text-center py-6">
                {t(lang, "noDiscoveredSkills")}
              </div>
            ) : (
              <div className="space-y-1.5">
                {scanResults.map((result) =>
                  result.skills.map((skill) => (
                    <div
                      key={skill.sourceDir}
                      className={`flex items-center gap-3 rounded-lg border p-2.5 text-sm transition-colors ${
                        skill.alreadyInstalled ? "bg-muted/20 opacity-75" : "hover:bg-muted/30"
                      }`}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{skill.name}</span>
                          {skill.alreadyInstalled && (
                            <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
                              <Check size={10} className="mr-0.5" />
                              {t(lang, "alreadyInstalled")}
                            </Badge>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground truncate mt-0.5">
                          {getSkillDescription(lang, skill.name, skill.description)}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant={skill.alreadyInstalled ? "outline" : "default"}
                        onClick={() => handleImport(skill)}
                        disabled={importingNames.has(skill.name)}
                        className="shrink-0 h-7 text-xs"
                      >
                        {importingNames.has(skill.name)
                          ? t(lang, "importing")
                          : skill.alreadyInstalled
                            ? t(lang, "overwrite")
                            : t(lang, "import")}
                      </Button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
