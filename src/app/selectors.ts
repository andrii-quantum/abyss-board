import type {
  AppState,
  Board,
  BoardFilters,
  Card,
  ID,
  Label,
  List,
  User,
} from "@/types";
import { getDueStatus } from "@/lib/utils";

/** Returns boards belonging to a workspace, most recently updated first. */
export function selectBoardsByWorkspace(
  state: AppState,
  workspaceId: ID,
): Board[] {
  return Object.values(state.boards)
    .filter((b) => b.workspaceId === workspaceId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function selectAllBoards(state: AppState): Board[] {
  return Object.values(state.boards).sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  );
}

export function selectRecentBoards(state: AppState, limit = 4): Board[] {
  return Object.values(state.boards)
    .filter((b) => b.lastViewedAt)
    .sort((a, b) =>
      (b.lastViewedAt ?? "").localeCompare(a.lastViewedAt ?? ""),
    )
    .slice(0, limit);
}

export function selectStarredBoards(state: AppState): Board[] {
  return selectAllBoards(state).filter((b) => b.starred);
}

export function selectListsForBoard(state: AppState, board: Board): List[] {
  return board.listIds
    .map((id) => state.lists[id])
    .filter((l): l is List => Boolean(l));
}

export function selectCardsForList(state: AppState, list: List): Card[] {
  return list.cardIds
    .map((id) => state.cards[id])
    .filter((c): c is Card => Boolean(c) && !c.archived);
}

export function selectLabelsForBoard(state: AppState, board: Board): Label[] {
  return board.labelIds
    .map((id) => state.labels[id])
    .filter((l): l is Label => Boolean(l));
}

function collectBoardParticipantIds(state: AppState, board: Board): Set<ID> {
  const userIds = new Set<ID>();

  for (const entry of board.activity) {
    if (entry.type === "card_created" || entry.type === "comment_added") {
      userIds.add(entry.userId);
    }
  }

  for (const card of Object.values(state.cards)) {
    if (card.boardId !== board.id) continue;
    for (const assigneeId of card.assigneeIds) {
      userIds.add(assigneeId);
    }
    for (const comment of card.comments) {
      userIds.add(comment.authorId);
    }
  }

  return userIds;
}

function usersFromIds(state: AppState, userIds: Iterable<ID>): User[] {
  return [...userIds]
    .map((id) => state.users[id])
    .filter((u): u is User => Boolean(u))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** Board roster: seeded members plus anyone who participated on the board. */
export function selectBoardMembers(state: AppState, board: Board): User[] {
  const userIds = new Set<ID>(board.memberIds);
  for (const id of collectBoardParticipantIds(state, board)) {
    userIds.add(id);
  }
  return usersFromIds(state, userIds);
}

/** Users who created a card, commented, or are assigned on any card in the board. */
export function selectBoardParticipants(state: AppState, board: Board): User[] {
  return usersFromIds(state, collectBoardParticipantIds(state, board));
}

export function selectArchivedCards(state: AppState, board: Board): Card[] {
  return Object.values(state.cards).filter(
    (c) => c.boardId === board.id && c.archived,
  );
}

export const EMPTY_FILTERS: BoardFilters = {
  search: "",
  labelIds: [],
  assigneeIds: [],
  due: null,
  priorities: [],
};

export function hasActiveFilters(filters: BoardFilters): boolean {
  return (
    filters.search.trim() !== "" ||
    filters.labelIds.length > 0 ||
    filters.assigneeIds.length > 0 ||
    filters.due !== null ||
    filters.priorities.length > 0
  );
}

/** Pure predicate used to decide whether a card passes the active filters. */
export function cardMatchesFilters(card: Card, filters: BoardFilters): boolean {
  const search = filters.search.trim().toLowerCase();
  if (search) {
    const haystack = [
      card.title,
      card.description,
      ...card.checklist.map((c) => c.text),
    ]
      .join(" ")
      .toLowerCase();
    if (!haystack.includes(search)) return false;
  }

  if (filters.labelIds.length > 0) {
    if (!filters.labelIds.some((id) => card.labelIds.includes(id))) return false;
  }

  if (filters.assigneeIds.length > 0) {
    if (!filters.assigneeIds.some((id) => card.assigneeIds.includes(id)))
      return false;
  }

  if (filters.priorities.length > 0) {
    if (!card.priority || !filters.priorities.includes(card.priority))
      return false;
  }

  if (filters.due) {
    const status = getDueStatus(card.dueDate);
    switch (filters.due) {
      case "none":
        if (card.dueDate) return false;
        break;
      case "overdue":
        if (status !== "overdue") return false;
        break;
      case "today":
        if (status !== "today") return false;
        break;
      case "week": {
        if (!card.dueDate) return false;
        const diff =
          new Date(card.dueDate).getTime() - Date.now();
        const week = 7 * 24 * 60 * 60 * 1000;
        if (diff < -24 * 60 * 60 * 1000 || diff > week) return false;
        break;
      }
    }
  }

  return true;
}

/** Counts non-archived cards across a board (for header stats). */
export function countBoardCards(state: AppState, board: Board): number {
  return board.listIds.reduce((sum, listId) => {
    const list = state.lists[listId];
    if (!list) return sum;
    return (
      sum +
      list.cardIds.filter((id) => state.cards[id] && !state.cards[id].archived)
        .length
    );
  }, 0);
}
