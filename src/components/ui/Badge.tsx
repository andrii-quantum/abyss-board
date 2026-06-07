import type { ReactNode } from "react";
import type { ColorToken } from "@/types";
import { COLOR_STYLES } from "@/lib/constants";
import { cx } from "@/lib/utils";

interface BadgeProps {
  children: ReactNode;
  color?: ColorToken;
  icon?: ReactNode;
  className?: string;
}

export function Badge({ children, color = "slate", icon, className }: BadgeProps) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-semibold",
        COLOR_STYLES[color].soft,
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}
