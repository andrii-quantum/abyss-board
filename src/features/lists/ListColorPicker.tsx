import { Check } from "lucide-react";
import type { ColorToken } from "@/types";
import { COLOR_STYLES, LIST_COLORS } from "@/lib/constants";
import { cx } from "@/lib/utils";

interface ListColorPickerProps {
  value: ColorToken;
  onChange: (color: ColorToken) => void;
  /** Compact swatch-only row (default) or with a label above. */
  variant?: "compact" | "labeled";
  className?: string;
}

export function ListColorPicker({
  value,
  onChange,
  variant = "compact",
  className,
}: ListColorPickerProps) {
  return (
    <div className={className}>
      {variant === "labeled" && (
        <p className="mb-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
          List color
        </p>
      )}
      <div
        className="flex flex-wrap gap-1.5"
        role="radiogroup"
        aria-label="List color"
      >
        {LIST_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            role="radio"
            aria-checked={value === color}
            aria-label={`Color ${color}`}
            onClick={() => onChange(color)}
            className={cx(
              "relative h-6 w-6 rounded-md ring-2 ring-offset-1 ring-offset-white transition dark:ring-offset-slate-800",
              COLOR_STYLES[color].dot,
              value === color
                ? "ring-slate-900 dark:ring-white"
                : "ring-transparent hover:ring-slate-300 dark:hover:ring-slate-600",
            )}
          >
            {value === color && (
              <Check className="absolute inset-0 m-auto h-3.5 w-3.5 text-white drop-shadow" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
