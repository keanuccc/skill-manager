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
import { Plus, Trash2, FolderCog } from "lucide-react";
import { type AgentConfig, type Lang } from "@/lib/types";
import { t } from "@/lib/i18n";
import { toast } from "sonner";

interface AgentManagerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  agents: AgentConfig[];
  lang: Lang;
  onAgentsChange: () => void;
}

export function AgentManagerDialog({
  open,
  onOpenChange,
  agents,
  lang,
  onAgentsChange,
}: AgentManagerDialogProps) {
  const [name, setName] = useState("");
  const [path, setPath] = useState("");
  const [busy, setBusy] = useState(false);

  const customAgents = agents.filter((a) => a.isCustom);

  async function handleAdd() {
    if (!path.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), skillsDir: path.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to add agent");
        return;
      }
      toast.success(t(lang, "toastAgentAdded"));
      setName("");
      setPath("");
      onAgentsChange();
    } finally {
      setBusy(false);
    }
  }

  async function handleRemove(id: string) {
    await fetch("/api/agents", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    toast.success(t(lang, "toastAgentRemoved"));
    onAgentsChange();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FolderCog size={16} />
            {t(lang, "addAgent")}
          </DialogTitle>
          <DialogDescription>
            {lang === "zh"
              ? "添加任意包含 SKILL.md 技能目录的 Agent"
              : "Add any agent with a skills directory containing SKILL.md folders"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <Label htmlFor="agent-name">{t(lang, "agentName")}</Label>
            <Input
              id="agent-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t(lang, "agentNamePlaceholder")}
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="agent-path">{t(lang, "agentPath")}</Label>
            <Input
              id="agent-path"
              value={path}
              onChange={(e) => setPath(e.target.value)}
              placeholder={t(lang, "agentPathPlaceholder")}
              className="mt-1.5 font-code text-xs"
              onKeyDown={(e) => e.key === "Enter" && !busy && handleAdd()}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            {lang === "zh"
              ? "目录下每个包含 SKILL.md 的子文件夹都会被视为一个技能"
              : "Every sub-folder containing SKILL.md will be treated as a skill"}
          </p>
        </div>

        {customAgents.length > 0 && (
          <div className="space-y-1.5 border-t border-border/60 pt-3">
            <div className="text-[11px] font-medium text-muted-foreground uppercase tracking-[0.12em]">
              {t(lang, "customAgent")}
            </div>
            {customAgents.map((agent) => (
              <div
                key={agent.id}
                className="flex items-center gap-2 rounded-xl border border-border/70 bg-card/50 px-3 py-2"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{agent.name}</span>
                    <Badge variant="outline" className="font-code text-[10px]">
                      {agent.id}
                    </Badge>
                  </div>
                  <div className="truncate font-code text-[11px] text-muted-foreground">
                    {agent.skillsDir}
                  </div>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  className="size-7 text-muted-foreground hover:text-destructive"
                  onClick={() => handleRemove(agent.id)}
                  aria-label={t(lang, "removeAgent")}
                >
                  <Trash2 size={13} />
                </Button>
              </div>
            ))}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {lang === "zh" ? "关闭" : "Close"}
          </Button>
          <Button onClick={handleAdd} disabled={!path.trim() || busy}>
            <Plus size={14} className="mr-1.5" />
            {t(lang, "addAgent")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
