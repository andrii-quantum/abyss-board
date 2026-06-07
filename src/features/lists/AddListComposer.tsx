import { useEffect, useRef, useState } from "react";
import { Plus, X } from "lucide-react";
import type { ColorToken } from "@/types";
import { DEFAULT_LIST_COLOR } from "@/lib/constants";
import { getListColumnClass } from "@/lib/listUtils";
import { ListColorPicker } from "./ListColorPicker";

interface AddListComposerProps {
  onAdd: (title: string, color: ColorToken) => void;
}

export function AddListComposer({ onAdd }: AddListComposerProps) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [color, setColor] = useState<ColorToken>(DEFAULT_LIST_COLOR);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  function reset() {
    setOpen(false);
    setValue("");
    setColor(DEFAULT_LIST_COLOR);
  }

  function submit() {
    const trimmed = value.trim();
    if (trimmed) {
      onAdd(trimmed, color);
      setValue("");
      setColor(DEFAULT_LIST_COLOR);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-11 w-72 shrink-0 items-center gap-2 rounded-2xl bg-white/60 px-3 text-sm font-medium text-slate-600 ring-1 ring-inset ring-slate-200 transition hover:bg-white dark:bg-slate-800/40 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-slate-800"
      >
        <Plus className="h-4 w-4" />
        Add a list
      </button>
    );
  }

  return (
    <div
      className={`w-72 shrink-0 rounded-2xl p-2.5 ${getListColumnClass(color)}`}
    >
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") submit();
          if (e.key === "Escape") reset();
        }}
        placeholder="Enter list title…"
        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-800 shadow-sm placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
      />

      <ListColorPicker
        value={color}
        onChange={setColor}
        variant="labeled"
        className="mt-2"
      />

      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={submit}
          className="inline-flex h-8 items-center rounded-lg bg-brand-600 px-3 text-sm font-medium text-white hover:bg-brand-700"
        >
          Add list
        </button>
        <button
          type="button"
          onClick={reset}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-black/5 dark:hover:bg-white/10"
          aria-label="Cancel"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
