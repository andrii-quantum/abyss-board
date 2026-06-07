import { useMemo, useState } from "react";
import type { ColorToken, User } from "@/types";
import { COLOR_STYLES, LABEL_COLORS } from "@/lib/constants";
import { cx, getInitials } from "@/lib/utils";
import { Tooltip } from "@/components/ui/Tooltip";

interface AvatarProps {
  user: User;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
  ring?: boolean;
  position?: "top" | "bottom";
}

const SIZES = {
  xs: "h-5 w-5 text-[9px]",
  sm: "h-6 w-6 text-[10px]",
  md: "h-8 w-8 text-xs",
  lg: "h-10 w-10 text-sm",
} as const;

/** Stable pseudo-random accent color derived from the user's identity. */
function getUserAvatarColor(user: User): ColorToken {
  if (user.color) return user.color;
  const key = user.animal ?? user.id ?? user.name;
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash + key.charCodeAt(i) * (i + 1)) % LABEL_COLORS.length;
  }
  return LABEL_COLORS[hash];
}

export function Avatar({
  user,
  size = "md",
  className,
  ring,
  position = "top",
}: AvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(user.avatarUrl) && !imgFailed;
  const avatarColor = useMemo(() => getUserAvatarColor(user), [user]);

  return (
    <Tooltip content={user.name} className="hover:z-10" position={position}>
      <span
        className={cx(
          "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold text-white",
          COLOR_STYLES[avatarColor].bg,
          SIZES[size],
          ring && "ring-2 ring-white dark:ring-slate-800",
          className,
        )}
        aria-label={user.name}
      >
        {showImage ? (
          <img
            src={user.avatarUrl}
            alt=""
            className="h-[88%] w-[88%] object-contain"
            onError={() => setImgFailed(true)}
          />
        ) : (
          getInitials(user.name)
        )}
      </span>
    </Tooltip>
  );
}

interface AvatarGroupProps {
  users: User[];
  max?: number;
  size?: AvatarProps["size"];
  tooltipPosition?: "top" | "bottom";
}

export function AvatarGroup({ users, max = 4, size = "sm", tooltipPosition = "top" }: AvatarGroupProps) {
  if (users.length === 0) return null;
  const shown = users.slice(0, max);
  const extra = users.length - shown.length;
  return (
    <div className="flex overflow-visible -space-x-1.5">
      {shown.map((u) => (
        <Avatar key={u.id} user={u} size={size} ring position={tooltipPosition} />
      ))}
      {extra > 0 && (
        <span
          className={cx(
            "inline-flex items-center justify-center rounded-full bg-slate-300 font-semibold text-slate-700 ring-2 ring-white dark:bg-slate-600 dark:text-slate-100 dark:ring-slate-800",
            size === "sm" ? "h-6 w-6 text-[10px]" : "h-8 w-8 text-xs",
          )}
        >
          +{extra}
        </span>
      )}
    </div>
  );
}
