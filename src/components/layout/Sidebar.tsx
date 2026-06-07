import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Plus,
  Star,
  Kanban,
  X,
  Moon,
  Sun,
} from "lucide-react";
import { useStore } from "@/app/store";
import {
  selectAllBoards,
  selectStarredBoards,
} from "@/app/selectors";
import { COVER_PRESETS } from "@/lib/constants";
import { cx } from "@/lib/utils";
import { useTheme } from "@/hooks/useTheme";
import { Avatar } from "@/components/ui/Avatar";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  onCreateBoard: () => void;
}

export function Sidebar({ open, onClose, onCreateBoard }: SidebarProps) {
  const { state } = useStore();
  const { theme, toggleTheme } = useTheme();
  const boards = selectAllBoards(state);
  const starred = selectStarredBoards(state);
  const workspace = Object.values(state.workspaces)[0];
  const user = state.users[state.currentUserId];

  const navItemClass = ({ isActive }: { isActive: boolean }) =>
    cx(
      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
      isActive
        ? "bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"
        : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
    );

  const boardNavClass = ({ isActive }: { isActive: boolean }) =>
    cx(navItemClass({ isActive }), "w-full text-left");

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className={cx(
          "fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm transition-opacity lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={cx(
          "fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform dark:border-slate-800 dark:bg-slate-900 lg:static lg:z-auto lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
        aria-label="Primary navigation"
      >
        <div className="flex items-center justify-between gap-2 px-4 py-4">
          <NavLink to="/dashboard" className="flex items-center gap-2" onClick={onClose}>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
              <Kanban className="h-5 w-5" />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
              Abyss Board
            </span>
          </NavLink>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {workspace && (
          <div className="mx-3 mb-2 flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5 dark:bg-slate-800/60">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-indigo-600 text-sm font-bold text-white">
              {workspace.name.slice(0, 1)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                {workspace.name}
              </p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {boards.length} board{boards.length === 1 ? "" : "s"}
              </p>
            </div>
          </div>
        )}

        <nav className="flex-1 space-y-1 overflow-y-auto scrollbar-thin px-3 py-2">
          <NavLink to="/dashboard" className={navItemClass} onClick={onClose}>
            <LayoutDashboard className="h-4.5 w-4.5" />
            Dashboard
          </NavLink>

          <button
            type="button"
            onClick={() => {
              onCreateBoard();
              onClose();
            }}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Plus className="h-4.5 w-4.5" />
            Create board
          </button>

          {starred.length > 0 && (
            <div className="pt-4">
              <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Starred
              </p>
              {starred.map((board) => (
                <BoardLink key={board.id} board={board} className={boardNavClass} onClose={onClose} />
              ))}
            </div>
          )}

          <div className="pt-4">
            <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Your boards
            </p>
            {boards.length === 0 && (
              <p className="px-3 py-2 text-sm text-slate-400">No boards yet</p>
            )}
            {boards.map((board) => (
              <BoardLink key={board.id} board={board} className={boardNavClass} onClose={onClose} />
            ))}
          </div>
        </nav>

        <div className="border-t border-slate-200 p-3 dark:border-slate-800">
          <div className="flex items-center gap-3">
            {user && <Avatar user={user} size="md" />}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                {user?.name}
              </p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {user?.email}
              </p>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              {theme === "dark" ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

function BoardLink({
  board,
  className,
  onClose,
}: {
  board: ReturnType<typeof selectAllBoards>[number];
  className: ({ isActive }: { isActive: boolean }) => string;
  onClose: () => void;
}) {
  const coverClass = COVER_PRESETS[board.cover.value] ?? "bg-brand-500";
  return (
    <NavLink
      to={`/board/${board.id}`}
      onClick={onClose}
      className={className}
    >
      <span className={cx("h-5 w-5 shrink-0 rounded-md", coverClass)} />
      <span className="flex-1 truncate">{board.title}</span>
      {board.starred && (
        <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />
      )}
    </NavLink>
  );
}
