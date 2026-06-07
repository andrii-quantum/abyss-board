import { useNavigate } from "react-router-dom";
import { MoreHorizontal, Pencil, Star, Trash2, Layers } from "lucide-react";
import type { Board } from "@/types";
import { COVER_PRESETS } from "@/lib/constants";
import { cx, timeAgo } from "@/lib/utils";
import { Popover, MenuItem } from "@/components/ui/Popover";

interface BoardCardProps {
  board: Board;
  cardCount: number;
  onToggleStar: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function BoardCard({
  board,
  cardCount,
  onToggleStar,
  onEdit,
  onDelete,
}: BoardCardProps) {
  const navigate = useNavigate();
  const coverClass = COVER_PRESETS[board.cover.value] ?? "bg-brand-500";

  return (
    <div className="group relative rounded-xl border border-slate-200 bg-white shadow-card transition-all hover:-translate-y-0.5 hover:shadow-cardHover dark:border-slate-700 dark:bg-slate-800">
      <button
        type="button"
        onClick={() => navigate(`/board/${board.id}`)}
        className="block w-full text-left"
      >
        <div className={cx("relative h-24 overflow-hidden rounded-t-xl", coverClass)}>
          <div className="absolute inset-0 bg-black/0 transition group-hover:bg-black/10" />
        </div>
        <div className="p-4">
          <h3 className="truncate font-semibold text-slate-900 dark:text-slate-100">
            {board.title}
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Layers className="h-3.5 w-3.5" />
            {cardCount} card{cardCount === 1 ? "" : "s"}
            <span aria-hidden="true">·</span>
            <span>updated {timeAgo(board.updatedAt)}</span>
          </p>
        </div>
      </button>

      <button
        type="button"
        onClick={onToggleStar}
        className={cx(
          "absolute right-2 top-2 rounded-lg p-1.5 backdrop-blur-sm transition",
          board.starred
            ? "bg-white/20 text-amber-300"
            : "bg-black/10 text-white/80 opacity-0 hover:bg-black/20 group-hover:opacity-100 focus-visible:opacity-100",
        )}
        aria-label={board.starred ? "Unstar board" : "Star board"}
        aria-pressed={board.starred}
      >
        <Star className={cx("h-4 w-4", board.starred && "fill-current")} />
      </button>

      <div className="absolute bottom-3 right-2 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
        <Popover
          align="end"
          placement="top"
          width="w-40"
          trigger={(props) => (
            <button
              {...props}
              type="button"
              className="rounded-lg bg-white/80 p-1.5 text-slate-600 shadow-sm ring-1 ring-slate-200 transition hover:bg-white dark:bg-slate-700/90 dark:text-slate-200 dark:ring-slate-600"
              aria-label="Board options"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
          )}
        >
          {(close) => (
            <>
              <MenuItem
                icon={<Pencil className="h-4 w-4" />}
                onClick={() => {
                  close();
                  onEdit();
                }}
              >
                Edit board
              </MenuItem>
              <MenuItem
                icon={<Star className="h-4 w-4" />}
                onClick={() => {
                  close();
                  onToggleStar();
                }}
              >
                {board.starred ? "Unstar" : "Star"}
              </MenuItem>
              <MenuItem
                danger
                icon={<Trash2 className="h-4 w-4" />}
                onClick={() => {
                  close();
                  onDelete();
                }}
              >
                Delete
              </MenuItem>
            </>
          )}
        </Popover>
      </div>
    </div>
  );
}
