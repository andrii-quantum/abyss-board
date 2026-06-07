import { useCallback, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  closestCorners,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragStartEvent,
  type DragOverEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import type { Board, BoardFilters, Card, Label, List, User } from "@/types";
import { useStore, useActions } from "@/app/store";
import { cardMatchesFilters, hasActiveFilters } from "@/app/selectors";
import { ListColumn } from "@/features/lists/ListColumn";
import { AddListComposer } from "@/features/lists/AddListComposer";
import { CardItem } from "@/features/cards/CardItem";
import { getListColumnClassFromList } from "@/lib/listUtils";
import { cx } from "@/lib/utils";
import { useToast } from "@/hooks/useToast";
import { useConfirm } from "@/hooks/useConfirm";

interface BoardViewProps {
  board: Board;
  filters: BoardFilters;
  onOpenCard: (cardId: string) => void;
}

type ActiveItem =
  | { type: "card"; id: string }
  | { type: "list"; id: string }
  | null;

export function BoardView({ board, filters, onOpenCard }: BoardViewProps) {
  const { state } = useStore();
  const actions = useActions();
  const toast = useToast();
  const confirm = useConfirm();
  const [active, setActive] = useState<ActiveItem>(null);

  const filtersActive = hasActiveFilters(filters);

  const lists: List[] = board.listIds
    .map((id) => state.lists[id])
    .filter((l): l is List => Boolean(l));

  const labelsById = state.labels;
  const usersById = state.users;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  /** Returns the list id that owns a given card or list id. */
  const findListId = useCallback(
    (id: string): string | null => {
      if (state.lists[id]) return id;
      const owner = lists.find((l) => l.cardIds.includes(id));
      return owner?.id ?? null;
    },
    [lists, state.lists],
  );

  /**
   * Nested sortables (lists + cards) share one DndContext. When dragging a list
   * horizontally, card droppables inside columns steal collisions — so list
   * reorder only worked on empty lists. Restrict collisions to list columns
   * while a list is being dragged.
   */
  const collisionDetection: CollisionDetection = useCallback(
    (args) => {
      if (args.active.data.current?.type === "list") {
        return closestCorners({
          ...args,
          droppableContainers: args.droppableContainers.filter((container) =>
            board.listIds.includes(String(container.id)),
          ),
        });
      }
      return closestCorners(args);
    },
    [board.listIds],
  );

  function handleDragStart(event: DragStartEvent) {
    const type = event.active.data.current?.type as "card" | "list" | undefined;
    if (type) setActive({ type, id: String(event.active.id) });
  }

  function handleDragOver(event: DragOverEvent) {
    const { active: a, over } = event;
    if (!over || a.data.current?.type !== "card") return;

    const activeId = String(a.id);
    const overId = String(over.id);
    const activeListId = findListId(activeId);
    const overListId = findListId(overId);
    if (!activeListId || !overListId || activeListId === overListId) return;

    const overIsList = Boolean(state.lists[overId]);
    const targetIds = state.lists[overListId].cardIds;
    const newIndex = overIsList ? targetIds.length : targetIds.indexOf(overId);
    actions.moveCard(activeId, overListId, newIndex < 0 ? targetIds.length : newIndex);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active: a, over } = event;
    setActive(null);
    if (!over) return;

    const activeId = String(a.id);
    const overId = String(over.id);
    const type = a.data.current?.type;

    if (type === "list") {
      const overListId = findListId(overId);
      if (!overListId) return;
      const oldIndex = board.listIds.indexOf(activeId);
      const newIndex = board.listIds.indexOf(overListId);
      if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
        actions.moveList(board.id, oldIndex, newIndex);
      }
      return;
    }

    // Card: finalize ordering within the (possibly new) list.
    const listId = findListId(activeId);
    const overListId = findListId(overId);
    if (!listId || !overListId) return;

    const ids = state.lists[listId].cardIds;
    const oldIndex = ids.indexOf(activeId);
    const overIsList = Boolean(state.lists[overId]);
    let newIndex = overIsList ? ids.length - 1 : ids.indexOf(overId);
    if (newIndex < 0) newIndex = ids.length - 1;
    if (oldIndex !== newIndex) {
      actions.moveCard(activeId, listId, newIndex);
    }
  }

  const activeCard: Card | null =
    active?.type === "card" ? state.cards[active.id] ?? null : null;
  const activeList: List | null =
    active?.type === "list" ? state.lists[active.id] ?? null : null;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetection}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActive(null)}
    >
      <div className="flex h-full items-start gap-3 overflow-x-auto scrollbar-thin px-3 py-4 sm:px-5">
        <SortableContext items={board.listIds} strategy={horizontalListSortingStrategy}>
          {lists.map((list) => {
            const allCards = list.cardIds
              .map((id) => state.cards[id])
              .filter((c): c is Card => Boolean(c) && !c.archived);
            const visibleCards = filtersActive
              ? allCards.filter((c) => cardMatchesFilters(c, filters))
              : allCards;
            return (
              <ListColumn
                key={list.id}
                list={list}
                cards={visibleCards}
                totalCount={allCards.length}
                labelsById={labelsById}
                usersById={usersById}
                onOpenCard={onOpenCard}
                onAddCard={(title) => actions.addCard(list.id, title)}
                onRename={(title) => actions.renameList(list.id, title)}
                onColorChange={(color) => actions.updateList(list.id, { color })}
                onDelete={async () => {
                  const ok = await confirm({
                    title: `Delete "${list.title}"?`,
                    description:
                      allCards.length > 0
                        ? `This list has ${allCards.length} card(s). Deleting it removes them too.`
                        : "This list will be removed.",
                    confirmLabel: "Delete list",
                    destructive: true,
                  });
                  if (ok) {
                    actions.deleteList(list.id);
                    toast.success("List deleted");
                  }
                }}
              />
            );
          })}
        </SortableContext>

        <AddListComposer onAdd={(title, color) => actions.addList(board.id, title, color)} />
      </div>

      <DragOverlay dropAnimation={{ duration: 200, easing: "cubic-bezier(0.2, 0, 0, 1)" }}>
        {activeCard && (
          <div className="w-72">
            <CardItem
              card={activeCard}
              labels={activeCard.labelIds
                .map((id) => labelsById[id])
                .filter((l): l is Label => Boolean(l))}
              assignees={activeCard.assigneeIds
                .map((id) => usersById[id])
                .filter((u): u is User => Boolean(u))}
              overlay
            />
          </div>
        )}
        {activeList && (
          <div
            className={cx(
              "w-72 rounded-2xl p-2.5 shadow-modal",
              getListColumnClassFromList(activeList),
            )}
          >
            <div className="px-1 py-1 text-sm font-semibold text-slate-700 dark:text-slate-100">
              {activeList.title}
            </div>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
