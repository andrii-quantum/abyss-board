import { Archive, RotateCcw, Trash2 } from "lucide-react";
import type { Card } from "@/types";
import { Modal } from "@/components/ui/Modal";
import { Button, IconButton } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

interface ArchivedCardsModalProps {
  open: boolean;
  onClose: () => void;
  cards: Card[];
  onRestore: (cardId: string) => void;
  onDelete: (cardId: string) => void;
}

export function ArchivedCardsModal({
  open,
  onClose,
  cards,
  onRestore,
  onDelete,
}: ArchivedCardsModalProps) {
  return (
    <Modal open={open} onClose={onClose} size="md" labelledBy="archived-title">
      <div className="p-6">
        <h2
          id="archived-title"
          className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-slate-100"
        >
          <Archive className="h-5 w-5" />
          Archived cards
        </h2>

        <div className="mt-5 space-y-2">
          {cards.length === 0 ? (
            <EmptyState
              icon={Archive}
              title="Nothing archived"
              description="Cards you archive will show up here so you can restore them later."
              className="py-8"
            />
          ) : (
            cards.map((card) => (
              <div
                key={card.id}
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900/40"
              >
                <span className="flex-1 truncate text-sm font-medium text-slate-700 dark:text-slate-200">
                  {card.title}
                </span>
                <IconButton label="Restore card" size="sm" onClick={() => onRestore(card.id)}>
                  <RotateCcw className="h-4 w-4" />
                </IconButton>
                <IconButton
                  label="Delete permanently"
                  size="sm"
                  variant="danger"
                  onClick={() => onDelete(card.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </IconButton>
              </div>
            ))
          )}
        </div>

        <div className="mt-6 flex justify-end">
          <Button variant="secondary" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
}
