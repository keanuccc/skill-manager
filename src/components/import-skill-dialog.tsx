"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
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
  agentId: string;
  onImportComplete: () => void;
}

export function ImportSkillDialog({ open, onOpenChange, lang, agentId, onImportComplete }: ImportSkillDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t(lang, "importSkill")}</DialogTitle>
          <DialogDescription>
            {lang === "zh"
              ? "从监视目录自动发现技能，或从本地文件和 URL 手动导入"
              : "Discover skills from watch directories, or import from local files and URLs"}
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="watch" className="mt-1">
          <TabsList className="w-full">
            <TabsTrigger value="watch" className="flex-1 gap-1.5">
              <FolderSearch size={14} />
              {t(lang, "watchDirectories")}
            </TabsTrigger>
            <TabsTrigger value="file" className="flex-1 gap-1.5">
              <FileText size={14} />
              {t(lang, "fromFileOrUrl")}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="watch" className="mt-4 max-h-[60vh] overflow-y-auto">
            <WatchDirPanel lang={lang} agentId={agentId} onImportComplete={onImportComplete} />
          </TabsContent>
          <TabsContent value="file" className="mt-4">
            <FileUrlImportPanel lang={lang} agentId={agentId} onImportComplete={onImportComplete} />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
