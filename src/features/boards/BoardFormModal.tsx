import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import type { Board, BoardCover } from "@/types";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { COVER_KEYS, COVER_PRESETS } from "@/lib/constants";
import { cx } from "@/lib/utils";

interface BoardFormModalProps {
  open: boolean;
  onClose: () => void;
  /** When provided the modal works in edit mode. */
  board?: Board | null;
  onSubmit: (values: { title: string; description: string; cover: BoardCover }) => void;
}

function coverFor(value: string): BoardCover {
  return { type: value.startsWith("bg-gradient") ? "gradient" : "color", value };
}

export function BoardFormModal({ open, onClose, board, onSubmit }: BoardFormModalProps) {
  const isEdit = Boolean(board);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [cover, setCover] = useState<string>(COVER_KEYS[0]);
  const [error, setError] = useState("");

  // Reset the form whenever the modal opens (for either create or edit).
  useEffect(() => {
    if (!open) return;
    setTitle(board?.title ?? "");
    setDescription(board?.description ?? "");
    setCover(board?.cover.value ?? COVER_KEYS[0]);
    setError("");
  }, [open, board]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Please enter a board title.");
      return;
    }
    onSubmit({
      title: title.trim(),
      description: description.trim(),
      cover: coverFor(cover),
    });
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} size="lg" labelledBy="board-form-title">
      <form onSubmit={handleSubmit} className="p-6">
        <h2
          id="board-form-title"
          className="text-lg font-semibold text-slate-900 dark:text-slate-100"
        >
          {isEdit ? "Edit board" : "Create board"}
        </h2>

        <div
          className={cx(
            "mt-4 flex h-28 items-end overflow-hidden rounded-xl p-4 shadow-inner",
            COVER_PRESETS[cover],
          )}
        >
          <span className="rounded-md bg-black/20 px-2 py-1 text-sm font-semibold text-white backdrop-blur-sm">
            {title.trim() || "Board preview"}
          </span>
        </div>

        <div className="mt-5 space-y-4">
          <Input
            name="board-title"
            label="Board title"
            placeholder="e.g. Product Roadmap"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError("");
            }}
            error={error || undefined}
            maxLength={60}
            autoFocus
          />

          <Textarea
            name="board-description"
            label="Description (optional)"
            placeholder="What is this board about?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            maxLength={160}
          />

          <div>
            <p className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Cover
            </p>
            <div className="grid grid-cols-6 gap-2 sm:grid-cols-8">
              {COVER_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCover(key)}
                  className={cx(
                    "relative h-10 rounded-lg ring-2 ring-offset-2 ring-offset-white transition dark:ring-offset-slate-800",
                    COVER_PRESETS[key],
                    cover === key
                      ? "ring-brand-500"
                      : "ring-transparent hover:ring-slate-300",
                  )}
                  aria-label={`Select ${key} cover`}
                  aria-pressed={cover === key}
                >
                  {cover === key && (
                    <Check className="absolute inset-0 m-auto h-5 w-5 text-white drop-shadow" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{isEdit ? "Save changes" : "Create board"}</Button>
        </div>
      </form>
    </Modal>
  );
}
