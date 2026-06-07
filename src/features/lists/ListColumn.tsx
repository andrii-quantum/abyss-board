import { useEffect, useRef, useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, MoreHorizontal, Palette, Pencil, Plus, Trash2, X } from "lucide-react";
import type { Card, ColorToken, Label, List, User } from "@/types";
import { cx } from "@/lib/utils";
import { getListColor, getListColumnClassFromList } from "@/lib/listUtils";
import { SortableCard } from "@/features/cards/SortableCard";
import { IconButton } from "@/components/ui/Button";
import { Popover, MenuItem } from "@/components/ui/Popover";
import { ListColorPicker } from "@/features/lists/ListColorPicker";

interface ListColumnProps {
  list: List;
  cards: Card[];
  totalCount: number;
  labelsById: Record<string, Label>;
  usersById: Record<string, User>;
  onOpenCard: (cardId: string) => void;
  onAddCard: (title: string) => void;
  onRename: (title: string) => void;
  onColorChange: (color: ColorToken) => void;
  onDelete: () => void;
}

export function ListColumn({
  list,
  cards,
  totalCount,
  labelsById,
  usersById,
  onOpenCard,
  onAddCard,
  onRename,
  onColorChange,
  onDelete,
}: ListColumnProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: list.id, data: { type: "list" } });

  const [editingTitle, setEditingTitle] = useState(false);
  const [title, setTitle] = useState(list.title);
  const [colorPickerOpen, setColorPickerOpen] = useState(false);

  useEffect(() => setTitle(list.title), [list.title]);

  function commitTitle() {
    setEditingTitle(false);
    const trimmed = title.trim();
    if (trimmed && trimmed !== list.title) onRename(trimmed);
    else setTitle(list.title);
  }

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cx(
        "flex max-h-full w-72 shrink-0 flex-col rounded-2xl",
        getListColumnClassFromList(list),
        isDragging && "opacity-50",
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-1 px-2.5 py-2.5">
        <button
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          className="cursor-grab touch-none rounded p-0.5 text-slate-400 hover:text-slate-600 active:cursor-grabbing dark:hover:text-slate-200"
          aria-label={`Drag list ${list.title}`}
        >
          <GripVertical className="h-4 w-4" />
        </button>

        {editingTitle ? (
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitTitle();
              if (e.key === "Escape") {
                setTitle(list.title);
                setEditingTitle(false);
              }
            }}
            className="flex-1 rounded-md border border-brand-500 bg-white px-2 py-1 text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-brand-500/30 dark:bg-slate-900 dark:text-slate-100"
            aria-label="List title"
          />
        ) : (
          <button
            type="button"
            onClick={() => setEditingTitle(true)}
            className="flex-1 truncate rounded-md px-1 py-1 text-left text-sm font-semibold text-slate-700 hover:bg-slate-300/50 dark:text-slate-100 dark:hover:bg-slate-700/50"
          >
            {list.title}
          </button>
        )}

        <span className="rounded-md bg-slate-300/60 px-1.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
          {totalCount}
        </span>

        <Popover
          width={colorPickerOpen ? "w-56" : "w-44"}
          trigger={(props) => (
            <IconButton
              {...props}
              label="List actions"
              size="sm"
              variant="ghost"
              onClick={() => {
                if (!props["aria-expanded"]) setColorPickerOpen(false);
                props.onClick();
              }}
            >
              <MoreHorizontal className="h-4 w-4" />
            </IconButton>
          )}
        >
          {(close) =>
            colorPickerOpen ? (
              <div className="p-1">
                <button
                  type="button"
                  onClick={() => setColorPickerOpen(false)}
                  className="mb-2 px-2 text-xs font-medium text-slate-500 transition hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                >
                  ← Back
                </button>
                <ListColorPicker
                  value={getListColor(list)}
                  onChange={(color) => {
                    onColorChange(color);
                    setColorPickerOpen(false);
                    close();
                  }}
                  variant="labeled"
                />
              </div>
            ) : (
              <>
                <MenuItem
                  icon={<Pencil className="h-4 w-4" />}
                  onClick={() => {
                    close();
                    setEditingTitle(true);
                  }}
                >
                  Rename list
                </MenuItem>
                <MenuItem
                  icon={<Palette className="h-4 w-4" />}
                  onClick={() => setColorPickerOpen(true)}
                >
                  Change list color
                </MenuItem>
                <MenuItem
                  danger
                  icon={<Trash2 className="h-4 w-4" />}
                  onClick={() => {
                    close();
                    onDelete();
                  }}
                >
                  Delete list
                </MenuItem>
              </>
            )
          }
        </Popover>
      </div>

      {/* Cards */}
      <div className="min-h-[2px] flex-1 space-y-2 overflow-y-auto scrollbar-thin px-2.5 pb-1">
        <SortableContext items={cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
          {cards.map((card) => (
            <SortableCard
              key={card.id}
              card={card}
              labels={card.labelIds
                .map((id) => labelsById[id])
                .filter((l): l is Label => Boolean(l))}
              assignees={card.assigneeIds
                .map((id) => usersById[id])
                .filter((u): u is User => Boolean(u))}
              onOpen={() => onOpenCard(card.id)}
            />
          ))}
        </SortableContext>

        {cards.length === 0 && (
          <p className="rounded-lg border border-dashed border-slate-300 px-3 py-4 text-center text-xs text-slate-400 dark:border-slate-600">
            {totalCount === 0 ? "No cards yet" : "No cards match filters"}
          </p>
        )}
      </div>

      {/* Add card */}
      <AddCardComposer onAdd={onAddCard} />
    </div>
  );
}

function AddCardComposer({ onAdd }: { onAdd: (title: string) => void }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open) textareaRef.current?.focus();
  }, [open]);

  function submit() {
    const trimmed = value.trim();
    if (trimmed) {
      onAdd(trimmed);
      setValue("");
      // Keep the composer open for fast multi-card entry.
      requestAnimationFrame(() => textareaRef.current?.focus());
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="m-2 flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-slate-500 transition hover:bg-slate-300/50 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-700/60 dark:hover:text-slate-200"
      >
        <Plus className="h-4 w-4" />
        Add a card
      </button>
    );
  }

  return (
    <div className="p-2">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
          if (e.key === "Escape") {
            setOpen(false);
            setValue("");
          }
        }}
        placeholder="Enter a title for this card…"
        rows={2}
        className="w-full resize-none rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-800 shadow-sm placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
      />
      <div className="mt-1.5 flex items-center gap-2">
        <button
          type="button"
          onClick={submit}
          className="inline-flex h-8 items-center rounded-lg bg-brand-600 px-3 text-sm font-medium text-white hover:bg-brand-700"
        >
          Add card
        </button>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setValue("");
          }}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-300/50 dark:hover:bg-slate-700"
          aria-label="Cancel"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
