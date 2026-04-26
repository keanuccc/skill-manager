"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Globe,
  MinusCircle,
  Cpu,
} from "lucide-react";
import { type SkillInfo, type Lang } from "@/lib/types";
import { t, tf } from "@/lib/i18n";

interface GlobalSkillsTabProps {
  lang: Lang;
}

export function GlobalSkillsTab({ lang }: GlobalSkillsTabProps) {
  const [skills, setSkills] = useState<SkillInfo[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    const res = await fetch("/api/skills");
    const data: SkillInfo[] = await res.json();
    setSkills(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const globalSkills = skills.filter((s) => s.isGlobal);

  async function removeFromGlobal(name: string) {
    await fetch("/api/skills", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, action: "unmarkGlobal" }),
    });
    setSkills((prev) => prev.map((s) => (s.name === name ? { ...s, isGlobal: false } : s)));
    toast.success(tf(lang, "toastUnmarkedGlobal", name));
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-muted-foreground flex items-center gap-2">
          <Cpu className="animate-spin" size={20} />
          {t(lang, "loadingSkills")}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="text-sm text-muted-foreground">
        {globalSkills.length} {t(lang, "globalSkillCount")}
      </div>

      {globalSkills.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground text-sm">
          <Globe size={32} className="mx-auto mb-2 opacity-50" />
          {t(lang, "noGlobalSkills")}
        </div>
      ) : (
        <div className="grid gap-2">
          {globalSkills.map((skill) => (
            <Card key={skill.name}>
              <CardContent className="py-3 px-4 flex items-center justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <Globe size={14} className="text-primary shrink-0" />
                    <span className="font-medium text-sm">{skill.name}</span>
                    <span className="text-xs text-muted-foreground">
                      ~{skill.estimatedTokens.toLocaleString()} {t(lang, "tokens")}
                    </span>
                  </div>
                  {skill.description && (
                    <p className="text-xs text-muted-foreground mt-0.5 ml-6 truncate">{skill.description}</p>
                  )}
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 text-xs gap-1 text-muted-foreground hover:text-destructive"
                  onClick={() => removeFromGlobal(skill.name)}
                >
                  <MinusCircle size={14} />
                  {t(lang, "removeFromGlobal")}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
