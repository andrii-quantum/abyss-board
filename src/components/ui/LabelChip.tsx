import type { Label } from "@/types";
import { COLOR_STYLES } from "@/lib/constants";
import { cx } from "@/lib/utils";

interface LabelChipProps {
  label: Label;
  /** Compact bar form used on board cards. */
  variant?: "chip" | "bar";
  className?: string;
}

export function LabelChip({ label, variant = "chip", className }: LabelChipProps) {
  const styles = COLOR_STYLES[label.color];
  if (variant === "bar") {
    return (
      <span
        className={cx("h-2 w-9 rounded-full", styles.dot, className)}
        title={label.name}
        aria-label={`Label: ${label.name}`}
      />
    );
  }
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-semibold",
        styles.soft,
        className,
      )}
    >
      <span className={cx("h-1.5 w-1.5 rounded-full", styles.dot)} />
      {label.name}
    </span>
  );
}
