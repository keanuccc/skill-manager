"use client";

import { useState, useEffect } from "react";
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
import { type SkillInfo, type CategoryItem, type ProjectSkillScheme, type Lang } from "@/lib/types";
import { t } from "@/lib/i18n";
import { SkillSelector } from "@/components/skill-selector";

interface SchemeEditorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialScheme?: ProjectSkillScheme | null;
  skills: SkillInfo[];
  categories: CategoryItem[];
  lang: Lang;
  onSave: (scheme: ProjectSkillScheme) => void;
}

export function SchemeEditorDialog({
  open,
  onOpenChange,
  initialScheme,
  skills,
  categories,
  lang,
  onSave,
}: SchemeEditorDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (open) {
      if (initialScheme) {
        setName(initialScheme.name);
        setDescription(initialScheme.description);
        setSelected(new Set(initialScheme.skills));
      } else {
        setName("");
        setDescription("");
        setSelected(new Set());
      }
    }
  }, [open, initialScheme]);

  const isEdit = !!initialScheme;

  function handleSubmit() {
    if (!name.trim() || selected.size === 0) return;
    const now = new Date().toISOString();
    const scheme: ProjectSkillScheme = {
      name: name.trim(),
      description: description.trim(),
      skills: [...selected],
      ...(isEdit ? { targetPath: initialScheme!.targetPath, createdAt: initialScheme!.createdAt } : { createdAt: now }),
      updatedAt: now,
    };
    onSave(scheme);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{t(lang, isEdit ? "editScheme" : "createScheme")}</DialogTitle>
          <DialogDescription>{t(lang, isEdit ? "editSchemeDesc" : "createSchemeDesc")}</DialogDescription>
        </DialogHeader>
        <div className="py-2 space-y-3 flex-1 overflow-y-auto">
          <div>
            <Label htmlFor="scheme-name">{t(lang, "schemeName")}</Label>
            <Input
              id="scheme-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t(lang, "schemeNamePlaceholder")}
              className="mt-2"
              disabled={isEdit}
            />
          </div>
          <div>
            <Label htmlFor="scheme-desc">{t(lang, "schemeDescription")}</Label>
            <Input
              id="scheme-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t(lang, "schemeDescriptionPlaceholder")}
              className="mt-2"
            />
          </div>
          <SkillSelector
            skills={skills}
            categories={categories}
            selected={selected}
            onSelectedChange={setSelected}
            lang={lang}
          />
        </div>
        <DialogFooter>
          <Button onClick={handleSubmit} disabled={!name.trim() || selected.size === 0}>
            {isEdit ? t(lang, "editScheme") : t(lang, "createScheme")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
