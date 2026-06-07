import { forwardRef } from "react";
import {
  AlignLeft,
  CheckSquare,
  Clock,
  MessageSquare,
  Paperclip,
} from "lucide-react";
import type { Card, Label, User } from "@/types";
import { COLOR_STYLES, PRIORITY_META } from "@/lib/constants";
import { cx, formatDueDate, getDueStatus } from "@/lib/utils";
import { LabelChip } from "@/components/ui/LabelChip";
import { AvatarGroup } from "@/components/ui/Avatar";

interface CardItemProps {
  card: Card;
  labels: Label[];
  assignees: User[];
  onClick?: () => void;
  /** Visual-only flag used by the drag overlay. */
  overlay?: boolean;
  dragging?: boolean;
}

const DUE_BADGE: Record<string, string> = {
  overdue: "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300",
  today: "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300",
  soon: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
  upcoming: "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300",
};

export const CardItem = forwardRef<HTMLDivElement, CardItemProps>(
  ({ card, labels, assignees, onClick, overlay, dragging, ...rest }, ref) => {
    const dueStatus = getDueStatus(card.dueDate);
    const checklistTotal = card.checklist.length;
    const checklistDone = card.checklist.filter((c) => c.done).length;
    const priority = card.priority ? PRIORITY_META[card.priority] : null;

    return (
      <div
        ref={ref}
        {...rest}
        className={cx(
          "group/card cursor-pointer rounded-xl border border-slate-200 bg-white p-3 text-left shadow-card transition dark:border-slate-700 dark:bg-slate-800",
          !overlay && "hover:border-slate-300 hover:shadow-cardHover dark:hover:border-slate-600",
          dragging && "opacity-40",
          overlay && "rotate-2 cursor-grabbing shadow-modal",
        )}
        onClick={onClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onClick?.();
          }
        }}
      >
        {labels.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-1">
            {labels.map((label) => (
              <LabelChip key={label.id} label={label} variant="bar" />
            ))}
          </div>
        )}

        <p className="text-sm font-medium leading-snug text-slate-800 dark:text-slate-100">
          {card.title}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
          {priority && (
            <span
              className={cx(
                "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-semibold",
                COLOR_STYLES[priority.color].soft,
              )}
            >
              {priority.label}
            </span>
          )}

          {card.dueDate && (
            <span
              className={cx(
                "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium",
                DUE_BADGE[dueStatus],
              )}
            >
              <Clock className="h-3 w-3" />
              {formatDueDate(card.dueDate)}
            </span>
          )}

          {card.description && <AlignLeft className="h-3.5 w-3.5" aria-label="Has description" />}

          {checklistTotal > 0 && (
            <span
              className={cx(
                "inline-flex items-center gap-1",
                checklistDone === checklistTotal &&
                  "text-green-600 dark:text-green-400",
              )}
            >
              <CheckSquare className="h-3.5 w-3.5" />
              {checklistDone}/{checklistTotal}
            </span>
          )}

          {card.comments.length > 0 && (
            <span className="inline-flex items-center gap-1">
              <MessageSquare className="h-3.5 w-3.5" />
              {card.comments.length}
            </span>
          )}

          {card.attachments.length > 0 && (
            <span className="inline-flex items-center gap-1">
              <Paperclip className="h-3.5 w-3.5" />
              {card.attachments.length}
            </span>
          )}

          {assignees.length > 0 && (
            <span className="ml-auto">
              <AvatarGroup users={assignees} size="sm" max={3} tooltipPosition="top" />
            </span>
          )}
        </div>
      </div>
    );
  },
);

CardItem.displayName = "CardItem";
