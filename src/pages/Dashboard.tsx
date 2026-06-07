import { useMemo, useState } from "react";
import { Clock, LayoutGrid, Plus, Search, LayoutDashboard } from "lucide-react";
import type { Board } from "@/types";
import { useStore } from "@/app/store";
import {
  countBoardCards,
  selectAllBoards,
  selectRecentBoards,
} from "@/app/selectors";
import { useLayout } from "@/app/AppLayout";
import { useToast } from "@/hooks/useToast";
import { useConfirm } from "@/hooks/useConfirm";
import { BoardCard } from "@/features/boards/BoardCard";
import { BoardFormModal } from "@/features/boards/BoardFormModal";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";

export function Dashboard() {
  const { state, actions } = useStore();
  const { openCreateBoard } = useLayout();
  const toast = useToast();
  const confirm = useConfirm();

  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Board | null>(null);

  const allBoards = selectAllBoards(state);
  const recent = selectRecentBoards(state, 4);
  const workspace = Object.values(state.workspaces)[0];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allBoards;
    return allBoards.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        (b.description ?? "").toLowerCase().includes(q),
    );
  }, [allBoards, query]);

  async function handleDelete(board: Board) {
    const ok = await confirm({
      title: `Delete "${board.title}"?`,
      description:
        "This permanently removes the board and all its lists and cards. This cannot be undone.",
      confirmLabel: "Delete board",
      destructive: true,
    });
    if (ok) {
      actions.deleteBoard(board.id);
      toast.success("Board deleted");
    }
  }

  return (
    <div className="h-full overflow-y-auto scrollbar-thin">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {workspace?.name ?? "Your boards"}
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {allBoards.length} board{allBoards.length === 1 ? "" : "s"} ·{" "}
              {workspace?.description}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search boards"
                aria-label="Search boards"
                className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <Button onClick={openCreateBoard} className="shrink-0">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">New board</span>
            </Button>
          </div>
        </div>

        {allBoards.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              icon={LayoutDashboard}
              title="No boards yet"
              description="Create your first board to start organizing tasks into lists and cards."
              action={
                <Button onClick={openCreateBoard}>
                  <Plus className="h-4 w-4" />
                  Create your first board
                </Button>
              }
            />
          </div>
        ) : (
          <>
            {/* Recent */}
            {!query && recent.length > 0 && (
              <section className="mt-8">
                <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  <Clock className="h-4 w-4" />
                  Recently viewed
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {recent.map((board) => (
                    <BoardCard
                      key={board.id}
                      board={board}
                      cardCount={countBoardCards(state, board)}
                      onToggleStar={() =>
                        actions.updateBoard(board.id, { starred: !board.starred })
                      }
                      onEdit={() => setEditing(board)}
                      onDelete={() => handleDelete(board)}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* All boards */}
            <section className="mt-8">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                <LayoutGrid className="h-4 w-4" />
                {query ? `Results (${filtered.length})` : "All boards"}
              </h2>

              {filtered.length === 0 ? (
                <EmptyState
                  icon={Search}
                  title="No boards match your search"
                  description={`We couldn't find any boards for "${query}".`}
                  action={
                    <Button variant="secondary" onClick={() => setQuery("")}>
                      Clear search
                    </Button>
                  }
                />
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {filtered.map((board) => (
                    <BoardCard
                      key={board.id}
                      board={board}
                      cardCount={countBoardCards(state, board)}
                      onToggleStar={() =>
                        actions.updateBoard(board.id, { starred: !board.starred })
                      }
                      onEdit={() => setEditing(board)}
                      onDelete={() => handleDelete(board)}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>

      <BoardFormModal
        open={editing !== null}
        board={editing}
        onClose={() => setEditing(null)}
        onSubmit={(values) => {
          if (editing) {
            actions.updateBoard(editing.id, {
              title: values.title,
              description: values.description,
              cover: values.cover,
            });
            toast.success("Board updated");
          }
        }}
      />
    </div>
  );
}
