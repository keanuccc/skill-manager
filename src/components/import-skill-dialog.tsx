"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { type Lang } from "@/lib/types";
import { t } from "@/lib/i18n";
import { WatchDirPanel } from "@/components/watch-dir-panel";
import { FileUrlImportPanel } from "@/components/file-url-import-panel";
import { FolderSearch, FileText } from "lucide-react";

interface ImportSkillDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lang: Lang;
  onImportComplete: () => void;
}

export function ImportSkillDialog({ open, onOpenChange, lang, onImportComplete }: ImportSkillDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t(lang, "importSkill")}</DialogTitle>
        </DialogHeader>
        <Tabs defaultValue="watch">
          <TabsList className="mb-3">
            <TabsTrigger value="watch" className="gap-1.5">
              <FolderSearch size={14} />
              {t(lang, "watchDirectories")}
            </TabsTrigger>
            <TabsTrigger value="file" className="gap-1.5">
              <FileText size={14} />
              {t(lang, "fromFileOrUrl")}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="watch">
            <WatchDirPanel lang={lang} onImportComplete={onImportComplete} />
          </TabsContent>
          <TabsContent value="file">
            <FileUrlImportPanel lang={lang} onImportComplete={onImportComplete} />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
