import { useState } from "react";
import { Check, Pencil, Plus, Trash2 } from "lucide-react";
import type { ColorToken, Label } from "@/types";
import { COLOR_STYLES, LABEL_COLORS } from "@/lib/constants";
import { cx } from "@/lib/utils";
import { Modal } from "@/components/ui/Modal";
import { Button, IconButton } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Tags } from "lucide-react";

interface LabelManagerModalProps {
  open: boolean;
  onClose: () => void;
  labels: Label[];
  onCreate: (name: string, color: ColorToken) => void;
  onUpdate: (labelId: string, changes: { name?: string; color?: ColorToken }) => void;
  onDelete: (labelId: string) => void;
}

export function LabelManagerModal({
  open,
  onClose,
  labels,
  onCreate,
  onUpdate,
  onDelete,
}: LabelManagerModalProps) {
  const [name, setName] = useState("");
  const [color, setColor] = useState<ColorToken>(LABEL_COLORS[0]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    onCreate(name.trim(), color);
    setName("");
  }

  return (
    <Modal open={open} onClose={onClose} size="md" labelledBy="label-manager-title">
      <div className="p-6">
        <h2
          id="label-manager-title"
          className="text-lg font-semibold text-slate-900 dark:text-slate-100"
        >
          Manage labels
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Labels help you categorize cards across this board.
        </p>

        <form onSubmit={handleCreate} className="mt-5 space-y-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New label name"
            maxLength={30}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 dark:border-slate-600 dark:bg-slate-900/60 dark:text-slate-100"
          />
          <div className="flex flex-wrap items-center gap-1.5">
            {LABEL_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={cx(
                  "h-7 w-7 rounded-md ring-2 ring-offset-1 ring-offset-white transition dark:ring-offset-slate-800",
                  COLOR_STYLES[c].dot,
                  color === c ? "ring-slate-900 dark:ring-white" : "ring-transparent",
                )}
                aria-label={`Color ${c}`}
                aria-pressed={color === c}
              >
                {color === c && <Check className="mx-auto h-4 w-4 text-white" />}
              </button>
            ))}
            <Button type="submit" size="sm" disabled={!name.trim()}>
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </div>
        </form>

        <div className="mt-6 space-y-2">
          {labels.length === 0 ? (
            <EmptyState
              icon={Tags}
              title="No labels yet"
              description="Create your first label above."
              className="py-8"
            />
          ) : (
            labels.map((label) => (
              <div
                key={label.id}
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2 dark:border-slate-700 dark:bg-slate-900/40"
              >
                <span className={cx("h-7 w-10 shrink-0 rounded-md", COLOR_STYLES[label.color].dot)} />
                {editingId === label.id ? (
                  <input
                    autoFocus
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        onUpdate(label.id, { name: editName.trim() || label.name });
                        setEditingId(null);
                      }
                      if (e.key === "Escape") setEditingId(null);
                    }}
                    className="flex-1 rounded-md border border-brand-500 bg-white px-2 py-1 text-sm dark:bg-slate-900 dark:text-slate-100"
                  />
                ) : (
                  <span className="flex-1 truncate text-sm font-medium text-slate-700 dark:text-slate-200">
                    {label.name}
                  </span>
                )}

                {editingId === label.id && (
                  <div className="flex flex-wrap gap-1">
                    {LABEL_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => onUpdate(label.id, { color: c })}
                        className={cx(
                          "h-4 w-4 rounded-full transition",
                          COLOR_STYLES[c].dot,
                          label.color === c && "ring-2 ring-slate-900 ring-offset-1 dark:ring-white",
                        )}
                        aria-label={`Set ${label.name} to ${c}`}
                      />
                    ))}
                  </div>
                )}

                {editingId === label.id ? (
                  <IconButton
                    label="Save label"
                    size="sm"
                    onClick={() => {
                      onUpdate(label.id, { name: editName.trim() || label.name });
                      setEditingId(null);
                    }}
                  >
                    <Check className="h-4 w-4" />
                  </IconButton>
                ) : (
                  <IconButton
                    label="Rename label"
                    size="sm"
                    onClick={() => {
                      setEditingId(label.id);
                      setEditName(label.name);
                    }}
                  >
                    <Pencil className="h-4 w-4" />
                  </IconButton>
                )}
                <IconButton
                  label="Delete label"
                  size="sm"
                  variant="danger"
                  onClick={() => onDelete(label.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </IconButton>
              </div>
            ))
          )}
        </div>

        <div className="mt-6 flex justify-end">
          <Button variant="secondary" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
}
