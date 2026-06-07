import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Archive,
  ChevronLeft,
  MoreHorizontal,
  Pencil,
  Star,
  Tags,
  Trash2,
} from "lucide-react";
import type { Board, BoardFilters, Label, User } from "@/types";
import { cx } from "@/lib/utils";
import { COVER_PRESETS } from "@/lib/constants";
import { AvatarGroup } from "@/components/ui/Avatar";
import { IconButton } from "@/components/ui/Button";
import { Popover, MenuItem } from "@/components/ui/Popover";
import { FilterControls } from "@/features/filters/FilterControls";

interface BoardHeaderProps {
  board: Board;
  members: User[];
  labels: Label[];
  archivedCount: number;
  filters: BoardFilters;
  onFiltersChange: (filters: BoardFilters) => void;
  onClearFilters: () => void;
  onRename: (title: string) => void;
  onToggleStar: () => void;
  onEdit: () => void;
  onManageLabels: () => void;
  onShowArchived: () => void;
  onDelete: () => void;
}

export function BoardHeader({
  board,
  members,
  labels,
  archivedCount,
  filters,
  onFiltersChange,
  onClearFilters,
  onRename,
  onToggleStar,
  onEdit,
  onManageLabels,
  onShowArchived,
  onDelete,
}: BoardHeaderProps) {
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(board.title);

  useEffect(() => setTitle(board.title), [board.title]);

  function commit() {
    setEditing(false);
    const trimmed = title.trim();
    if (trimmed && trimmed !== board.title) onRename(trimmed);
    else setTitle(board.title);
  }

  const coverClass = COVER_PRESETS[board.cover.value] ?? "bg-brand-600";

  return (
    <header className={cx("relative", coverClass)}>
      {/* Subtle scrim so white controls stay legible on light covers */}
      <div className="bg-black/25">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-3 sm:px-5">
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="inline-flex h-9 items-center gap-1 rounded-lg px-2 text-sm font-medium text-white/90 transition hover:bg-white/20"
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Boards</span>
          </button>

          {editing ? (
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={commit}
              onKeyDown={(e) => {
                if (e.key === "Enter") commit();
                if (e.key === "Escape") {
                  setTitle(board.title);
                  setEditing(false);
                }
              }}
              className="h-9 rounded-lg border-0 bg-white/95 px-2.5 text-lg font-bold text-slate-900 focus:ring-2 focus:ring-white"
              aria-label="Board title"
            />
          ) : (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="truncate rounded-lg px-2 py-1 text-lg font-bold text-white transition hover:bg-white/20"
              title="Rename board"
            >
              {board.title}
            </button>
          )}

          <button
            type="button"
            onClick={onToggleStar}
            className="rounded-lg p-2 text-white/90 transition hover:bg-white/20"
            aria-label={board.starred ? "Unstar board" : "Star board"}
            aria-pressed={board.starred}
          >
            <Star className={cx("h-4 w-4", board.starred && "fill-amber-300 text-amber-300")} />
          </button>

          {members.length > 0 && (
            <div className="hidden rounded-lg bg-white/15 px-2 py-1 sm:block">
              <AvatarGroup users={members} size="sm" max={5} tooltipPosition="bottom" />
            </div>
          )}

          <div className="ml-auto flex items-center gap-2">
            <FilterControls
              filters={filters}
              onChange={onFiltersChange}
              onClear={onClearFilters}
              labels={labels}
              members={members}
            />

            <Popover
              width="w-52"
              trigger={(props) => (
                <IconButton
                  {...props}
                  label="Board menu"
                  className="bg-white/15 text-white hover:bg-white/25"
                >
                  <MoreHorizontal className="h-5 w-5" />
                </IconButton>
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
                    icon={<Tags className="h-4 w-4" />}
                    onClick={() => {
                      close();
                      onManageLabels();
                    }}
                  >
                    Manage labels
                  </MenuItem>
                  <MenuItem
                    icon={<Archive className="h-4 w-4" />}
                    onClick={() => {
                      close();
                      onShowArchived();
                    }}
                  >
                    Archived cards
                    {archivedCount > 0 && (
                      <span className="ml-auto rounded-full bg-slate-200 px-1.5 text-xs font-semibold text-slate-600 dark:bg-slate-600 dark:text-slate-200">
                        {archivedCount}
                      </span>
                    )}
                  </MenuItem>
                  <div className="my-1 border-t border-slate-200 dark:border-slate-700" />
                  <MenuItem
                    danger
                    icon={<Trash2 className="h-4 w-4" />}
                    onClick={() => {
                      close();
                      onDelete();
                    }}
                  >
                    Delete board
                  </MenuItem>
                </>
              )}
            </Popover>
          </div>
        </div>
      </div>
    </header>
  );
}
