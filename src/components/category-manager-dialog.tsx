"use client";

import { useState } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Pencil, Trash2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { type CategoryItem, type Lang } from "@/lib/types";
import { t } from "@/lib/i18n";

interface CategoryManagerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: CategoryItem[];
  lang: Lang;
  onCreate: (name: string) => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
  onReorder: (orderedIds: string[]) => void;
}

function SortableCategory({
  category,
  isDefault,
  lang,
  onRename,
  onDelete,
}: {
  category: CategoryItem;
  isDefault: boolean;
  lang: Lang;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: category.id });
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(category.name);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  function handleRename() {
    if (editName.trim() && editName.trim() !== category.name) {
      onRename(category.id, editName.trim());
    }
    setEditing(false);
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-2 rounded-xl border border-border/70 bg-card/70 px-3 py-2 shadow-elevation transition-colors hover:border-primary/25"
    >
      {!isDefault && (
        <button
          className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground"
          {...attributes}
          {...listeners}
        >
          <GripVertical size={16} />
        </button>
      )}
      {isDefault && <div className="w-4" />}
      {editing ? (
        <Input
          value={editName}
          onChange={(e) => setEditName(e.target.value)}
          onBlur={handleRename}
          onKeyDown={(e) => e.key === "Enter" && handleRename()}
          className="h-7 text-sm flex-1"
          autoFocus
        />
      ) : (
        <span className="text-sm font-medium flex-1">{category.name}</span>
      )}
      {isDefault && (
        <Badge variant="secondary" className="text-xs">
          {t(lang, "defaultCategory")}
        </Badge>
      )}
      {!isDefault && !editing && (
        <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => { setEditName(category.name); setEditing(true); }}>
          <Pencil size={12} />
        </Button>
      )}
      {!isDefault && (
        <Button size="icon" variant="ghost" className="h-6 w-6 text-muted-foreground hover:text-destructive" onClick={() => onDelete(category.id)}>
          <Trash2 size={12} />
        </Button>
      )}
    </div>
  );
}

export function CategoryManagerDialog({
  open,
  onOpenChange,
  categories,
  lang,
  onCreate,
  onRename,
  onDelete,
  onReorder,
}: CategoryManagerDialogProps) {
  const [newName, setNewName] = useState("");
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const items = [...categories].sort((a, b) => a.order - b.order);
    const oldIndex = items.findIndex((c) => c.id === active.id);
    const newIndex = items.findIndex((c) => c.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = [...items];
    const [moved] = reordered.splice(oldIndex, 1);
    reordered.splice(newIndex, 0, moved);
    onReorder(reordered.map((c) => c.id));
  }

  function handleCreate() {
    if (!newName.trim()) return;
    onCreate(newName.trim());
    setNewName("");
  }

  const sorted = [...categories].sort((a, b) => a.order - b.order);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t(lang, "manageCategories")}</DialogTitle>
          <DialogDescription>
            {t(lang, "dragToReassign")}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2 py-2">
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={sorted.map((c) => c.id)} strategy={verticalListSortingStrategy}>
              {sorted.map((cat) => (
                <SortableCategory
                  key={cat.id}
                  category={cat}
                  isDefault={cat.id === "other"}
                  lang={lang}
                  onRename={onRename}
                  onDelete={onDelete}
                />
              ))}
            </SortableContext>
          </DndContext>
          <div className="flex gap-2 pt-2">
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={t(lang, "categoryNamePlaceholder")}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              className="h-8 text-sm"
            />
            <Button size="sm" onClick={handleCreate} disabled={!newName.trim()}>
              <Plus size={14} className="mr-1" />
              {t(lang, "create")}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
