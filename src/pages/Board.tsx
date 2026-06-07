import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { FolderOpen } from "lucide-react";
import type { BoardFilters } from "@/types";
import { useStore, useActions } from "@/app/store";
import {
  EMPTY_FILTERS,
  selectArchivedCards,
  selectBoardMembers,
  selectLabelsForBoard,
} from "@/app/selectors";
import { useToast } from "@/hooks/useToast";
import { useConfirm } from "@/hooks/useConfirm";
import { BoardHeader } from "@/features/boards/BoardHeader";
import { BoardView } from "@/features/boards/BoardView";
import { BoardFormModal } from "@/features/boards/BoardFormModal";
import { CardDetailModal } from "@/features/cards/CardDetailModal";
import { LabelManagerModal } from "@/features/labels/LabelManagerModal";
import { ArchivedCardsModal } from "@/features/cards/ArchivedCardsModal";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";

export function Board() {
  const { boardId = "" } = useParams();
  const navigate = useNavigate();
  const { state, actions } = useStore();
  const boardActions = useActions();
  const toast = useToast();
  const confirm = useConfirm();

  const board = state.boards[boardId];

  const [searchParams, setSearchParams] = useSearchParams();
  const openCardId = searchParams.get("card");

  const [filters, setFilters] = useState<BoardFilters>(EMPTY_FILTERS);
  const [editOpen, setEditOpen] = useState(false);
  const [labelsOpen, setLabelsOpen] = useState(false);
  const [archivedOpen, setArchivedOpen] = useState(false);

  // Record that this board was viewed (for the dashboard "recent" section).
  useEffect(() => {
    if (board) actions.viewBoard(board.id);
    // Only when the board id changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardId]);

  // Reset filters when navigating between boards.
  useEffect(() => {
    setFilters(EMPTY_FILTERS);
  }, [boardId]);

  if (!board) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <EmptyState
          icon={FolderOpen}
          title="Board not found"
          description="This board may have been deleted or the link is incorrect."
          action={
            <Button onClick={() => navigate("/dashboard")}>Back to dashboard</Button>
          }
        />
      </div>
    );
  }

  const members = selectBoardMembers(state, board);
  const labels = selectLabelsForBoard(state, board);
  const archived = selectArchivedCards(state, board);

  function openCard(cardId: string) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set("card", cardId);
      return next;
    });
  }

  function closeCard() {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete("card");
      return next;
    });
  }

  async function handleDeleteBoard() {
    const ok = await confirm({
      title: `Delete "${board.title}"?`,
      description:
        "This permanently removes the board and all of its lists and cards.",
      confirmLabel: "Delete board",
      destructive: true,
    });
    if (ok) {
      boardActions.deleteBoard(board.id);
      toast.success("Board deleted");
      navigate("/dashboard");
    }
  }

  return (
    <div className="flex h-full flex-col">
      <BoardHeader
        board={board}
        members={members}
        labels={labels}
        archivedCount={archived.length}
        filters={filters}
        onFiltersChange={setFilters}
        onClearFilters={() => setFilters(EMPTY_FILTERS)}
        onRename={(title) => boardActions.updateBoard(board.id, { title })}
        onToggleStar={() =>
          boardActions.updateBoard(board.id, { starred: !board.starred })
        }
        onEdit={() => setEditOpen(true)}
        onManageLabels={() => setLabelsOpen(true)}
        onShowArchived={() => setArchivedOpen(true)}
        onDelete={handleDeleteBoard}
      />

      <div className="min-h-0 flex-1 bg-slate-100 dark:bg-slate-950">
        <BoardView board={board} filters={filters} onOpenCard={openCard} />
      </div>

      <CardDetailModal
        cardId={openCardId}
        board={board}
        onClose={closeCard}
        onManageLabels={() => setLabelsOpen(true)}
      />

      <BoardFormModal
        open={editOpen}
        board={board}
        onClose={() => setEditOpen(false)}
        onSubmit={(values) => {
          boardActions.updateBoard(board.id, {
            title: values.title,
            description: values.description,
            cover: values.cover,
          });
          toast.success("Board updated");
        }}
      />

      <LabelManagerModal
        open={labelsOpen}
        onClose={() => setLabelsOpen(false)}
        labels={labels}
        onCreate={(name, color) => boardActions.addLabel(board.id, name, color)}
        onUpdate={(labelId, changes) => boardActions.updateLabel(labelId, changes)}
        onDelete={(labelId) => boardActions.deleteLabel(labelId)}
      />

      <ArchivedCardsModal
        open={archivedOpen}
        onClose={() => setArchivedOpen(false)}
        cards={archived}
        onRestore={(cardId) => {
          boardActions.archiveCard(cardId, false);
          toast.success("Card restored");
        }}
        onDelete={(cardId) => {
          boardActions.deleteCard(cardId);
          toast.success("Card deleted");
        }}
      />
    </div>
  );
}
