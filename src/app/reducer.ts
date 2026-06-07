import type {
  ActivityLog,
  ActivityType,
  AppState,
  Board,
  BoardCover,
  Card,
  ChecklistItem,
  ColorToken,
  ID,
  List,
  Priority,
} from "@/types";
import { arrayMove, nowISO, uid } from "@/lib/utils";
import { DEFAULT_LIST_COLOR } from "@/lib/constants";

/**
 * All state mutations flow through this pure reducer. Components never mutate
 * state directly; they dispatch typed actions (usually via the bound helpers
 * exposed by the store provider).
 */
export type Action =
  // Boards
  | { type: "ADD_BOARD"; payload: { title: string; cover: BoardCover; workspaceId: ID; description?: string } }
  | { type: "UPDATE_BOARD"; payload: { boardId: ID; changes: Partial<Pick<Board, "title" | "description" | "cover" | "starred">> } }
  | { type: "DELETE_BOARD"; payload: { boardId: ID } }
  | { type: "VIEW_BOARD"; payload: { boardId: ID } }
  // Lists
  | { type: "ADD_LIST"; payload: { boardId: ID; title: string; color?: ColorToken } }
  | { type: "RENAME_LIST"; payload: { listId: ID; title: string } }
  | { type: "UPDATE_LIST"; payload: { listId: ID; changes: Partial<Pick<List, "title" | "color">> } }
  | { type: "DELETE_LIST"; payload: { listId: ID } }
  | { type: "MOVE_LIST"; payload: { boardId: ID; fromIndex: number; toIndex: number } }
  // Cards
  | { type: "ADD_CARD"; payload: { listId: ID; title: string } }
  | { type: "UPDATE_CARD"; payload: { cardId: ID; changes: Partial<Card> } }
  | { type: "DELETE_CARD"; payload: { cardId: ID } }
  | { type: "ARCHIVE_CARD"; payload: { cardId: ID; archived: boolean } }
  | { type: "MOVE_CARD"; payload: { cardId: ID; toListId: ID; toIndex: number } }
  // Card sub-entities
  | { type: "ADD_COMMENT"; payload: { cardId: ID; text: string } }
  | { type: "DELETE_COMMENT"; payload: { cardId: ID; commentId: ID } }
  | { type: "ADD_CHECKLIST_ITEM"; payload: { cardId: ID; text: string } }
  | { type: "TOGGLE_CHECKLIST_ITEM"; payload: { cardId: ID; itemId: ID } }
  | { type: "UPDATE_CHECKLIST_ITEM"; payload: { cardId: ID; itemId: ID; text: string } }
  | { type: "DELETE_CHECKLIST_ITEM"; payload: { cardId: ID; itemId: ID } }
  | { type: "ADD_ATTACHMENT"; payload: { cardId: ID; name: string; url: string } }
  | { type: "DELETE_ATTACHMENT"; payload: { cardId: ID; attachmentId: ID } }
  | { type: "TOGGLE_CARD_LABEL"; payload: { cardId: ID; labelId: ID } }
  | { type: "TOGGLE_CARD_ASSIGNEE"; payload: { cardId: ID; userId: ID } }
  // Labels
  | { type: "ADD_LABEL"; payload: { boardId: ID; name: string; color: ColorToken } }
  | { type: "UPDATE_LABEL"; payload: { labelId: ID; changes: Partial<{ name: string; color: ColorToken }> } }
  | { type: "DELETE_LABEL"; payload: { labelId: ID } }
  // Misc
  | { type: "REPLACE_STATE"; payload: { state: AppState } };

function logActivity(
  board: Board,
  type: ActivityType,
  message: string,
  userId: ID,
  cardId?: ID,
): Board {
  const entry: ActivityLog = {
    id: uid("ac"),
    type,
    message,
    userId,
    createdAt: nowISO(),
    cardId,
  };
  // Keep the most recent 50 entries to bound storage growth.
  return { ...board, activity: [entry, ...board.activity].slice(0, 50) };
}

function touchBoard(board: Board): Board {
  return { ...board, updatedAt: nowISO() };
}

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "ADD_BOARD": {
      const id = uid("b");
      const board: Board = {
        id,
        workspaceId: action.payload.workspaceId,
        title: action.payload.title.trim() || "Untitled board",
        description: action.payload.description,
        cover: action.payload.cover,
        listIds: [],
        labelIds: [],
        memberIds: [state.currentUserId],
        starred: false,
        activity: [],
        createdAt: nowISO(),
        updatedAt: nowISO(),
        lastViewedAt: nowISO(),
      };
      const withActivity = logActivity(
        board,
        "board_created",
        "created this board",
        state.currentUserId,
      );
      return { ...state, boards: { ...state.boards, [id]: withActivity } };
    }

    case "UPDATE_BOARD": {
      const board = state.boards[action.payload.boardId];
      if (!board) return state;
      const updated = touchBoard({ ...board, ...action.payload.changes });
      return { ...state, boards: { ...state.boards, [board.id]: updated } };
    }

    case "VIEW_BOARD": {
      const board = state.boards[action.payload.boardId];
      if (!board) return state;
      return {
        ...state,
        boards: {
          ...state.boards,
          [board.id]: { ...board, lastViewedAt: nowISO() },
        },
      };
    }

    case "DELETE_BOARD": {
      const board = state.boards[action.payload.boardId];
      if (!board) return state;
      const boards = { ...state.boards };
      delete boards[board.id];
      const lists = { ...state.lists };
      const cards = { ...state.cards };
      const labels = { ...state.labels };
      board.listIds.forEach((listId) => {
        const list = lists[listId];
        list?.cardIds.forEach((cardId) => delete cards[cardId]);
        delete lists[listId];
      });
      board.labelIds.forEach((labelId) => delete labels[labelId]);
      return { ...state, boards, lists, cards, labels };
    }

    case "ADD_LIST": {
      const board = state.boards[action.payload.boardId];
      if (!board) return state;
      const id = uid("l");
      const list: List = {
        id,
        boardId: board.id,
        title: action.payload.title.trim() || "New list",
        cardIds: [],
        color: action.payload.color ?? DEFAULT_LIST_COLOR,
      };
      const updatedBoard = logActivity(
        { ...board, listIds: [...board.listIds, id] },
        "list_created",
        `added list "${list.title}"`,
        state.currentUserId,
      );
      return {
        ...state,
        lists: { ...state.lists, [id]: list },
        boards: { ...state.boards, [board.id]: touchBoard(updatedBoard) },
      };
    }

    case "RENAME_LIST": {
      const list = state.lists[action.payload.listId];
      if (!list) return state;
      return {
        ...state,
        lists: {
          ...state.lists,
          [list.id]: { ...list, title: action.payload.title.trim() || list.title },
        },
      };
    }

    case "UPDATE_LIST": {
      const list = state.lists[action.payload.listId];
      if (!list) return state;
      return {
        ...state,
        lists: {
          ...state.lists,
          [list.id]: { ...list, ...action.payload.changes },
        },
      };
    }

    case "DELETE_LIST": {
      const list = state.lists[action.payload.listId];
      if (!list) return state;
      const board = state.boards[list.boardId];
      const lists = { ...state.lists };
      const cards = { ...state.cards };
      list.cardIds.forEach((cardId) => delete cards[cardId]);
      delete lists[list.id];
      const boards = board
        ? {
            ...state.boards,
            [board.id]: touchBoard({
              ...board,
              listIds: board.listIds.filter((lid) => lid !== list.id),
            }),
          }
        : state.boards;
      return { ...state, lists, cards, boards };
    }

    case "MOVE_LIST": {
      const board = state.boards[action.payload.boardId];
      if (!board) return state;
      const listIds = arrayMove(
        board.listIds,
        action.payload.fromIndex,
        action.payload.toIndex,
      );
      return {
        ...state,
        boards: { ...state.boards, [board.id]: { ...board, listIds } },
      };
    }

    case "ADD_CARD": {
      const list = state.lists[action.payload.listId];
      if (!list) return state;
      const id = uid("c");
      const card: Card = {
        id,
        listId: list.id,
        boardId: list.boardId,
        title: action.payload.title.trim(),
        description: "",
        labelIds: [],
        checklist: [],
        dueDate: null,
        priority: null,
        assigneeIds: [state.currentUserId],
        comments: [],
        attachments: [],
        archived: false,
        createdAt: nowISO(),
        updatedAt: nowISO(),
      };
      const board = state.boards[list.boardId];
      const boards = board
        ? {
            ...state.boards,
            [board.id]: touchBoard(
              logActivity(
                board,
                "card_created",
                `added "${card.title}"`,
                state.currentUserId,
                id,
              ),
            ),
          }
        : state.boards;
      return {
        ...state,
        cards: { ...state.cards, [id]: card },
        lists: {
          ...state.lists,
          [list.id]: { ...list, cardIds: [...list.cardIds, id] },
        },
        boards,
      };
    }

    case "UPDATE_CARD": {
      const card = state.cards[action.payload.cardId];
      if (!card) return state;
      const updated: Card = {
        ...card,
        ...action.payload.changes,
        updatedAt: nowISO(),
      };
      return { ...state, cards: { ...state.cards, [card.id]: updated } };
    }

    case "ARCHIVE_CARD": {
      const card = state.cards[action.payload.cardId];
      if (!card) return state;
      const updated = { ...card, archived: action.payload.archived, updatedAt: nowISO() };
      const board = state.boards[card.boardId];
      const boards = board
        ? {
            ...state.boards,
            [board.id]: logActivity(
              board,
              "card_archived",
              `${action.payload.archived ? "archived" : "restored"} "${card.title}"`,
              state.currentUserId,
              card.id,
            ),
          }
        : state.boards;
      return { ...state, cards: { ...state.cards, [card.id]: updated }, boards };
    }

    case "DELETE_CARD": {
      const card = state.cards[action.payload.cardId];
      if (!card) return state;
      const cards = { ...state.cards };
      delete cards[card.id];
      const list = state.lists[card.listId];
      const lists = list
        ? {
            ...state.lists,
            [list.id]: {
              ...list,
              cardIds: list.cardIds.filter((cid) => cid !== card.id),
            },
          }
        : state.lists;
      return { ...state, cards, lists };
    }

    case "MOVE_CARD": {
      const card = state.cards[action.payload.cardId];
      if (!card) return state;
      const sourceList = state.lists[card.listId];
      const targetList = state.lists[action.payload.toListId];
      if (!sourceList || !targetList) return state;

      const lists = { ...state.lists };

      if (sourceList.id === targetList.id) {
        const current = sourceList.cardIds.filter((id) => id !== card.id);
        const index = Math.max(0, Math.min(action.payload.toIndex, current.length));
        current.splice(index, 0, card.id);
        lists[sourceList.id] = { ...sourceList, cardIds: current };
        return { ...state, lists };
      }

      lists[sourceList.id] = {
        ...sourceList,
        cardIds: sourceList.cardIds.filter((id) => id !== card.id),
      };
      const targetIds = lists[targetList.id]
        ? [...lists[targetList.id].cardIds]
        : [...targetList.cardIds];
      const index = Math.max(0, Math.min(action.payload.toIndex, targetIds.length));
      targetIds.splice(index, 0, card.id);
      lists[targetList.id] = { ...targetList, cardIds: targetIds };

      const cards = {
        ...state.cards,
        [card.id]: { ...card, listId: targetList.id, updatedAt: nowISO() },
      };
      const board = state.boards[card.boardId];
      const boards = board
        ? {
            ...state.boards,
            [board.id]: logActivity(
              board,
              "card_moved",
              `moved "${card.title}" to ${targetList.title}`,
              state.currentUserId,
              card.id,
            ),
          }
        : state.boards;
      return { ...state, lists, cards, boards };
    }

    case "ADD_COMMENT": {
      const card = state.cards[action.payload.cardId];
      if (!card || !action.payload.text.trim()) return state;
      const comment = {
        id: uid("cm"),
        authorId: state.currentUserId,
        text: action.payload.text.trim(),
        createdAt: nowISO(),
      };
      const updated = { ...card, comments: [...card.comments, comment] };
      const board = state.boards[card.boardId];
      const boards = board
        ? {
            ...state.boards,
            [board.id]: logActivity(
              board,
              "comment_added",
              `commented on "${card.title}"`,
              state.currentUserId,
              card.id,
            ),
          }
        : state.boards;
      return { ...state, cards: { ...state.cards, [card.id]: updated }, boards };
    }

    case "DELETE_COMMENT": {
      const card = state.cards[action.payload.cardId];
      if (!card) return state;
      return {
        ...state,
        cards: {
          ...state.cards,
          [card.id]: {
            ...card,
            comments: card.comments.filter((c) => c.id !== action.payload.commentId),
          },
        },
      };
    }

    case "ADD_CHECKLIST_ITEM": {
      const card = state.cards[action.payload.cardId];
      if (!card || !action.payload.text.trim()) return state;
      const item: ChecklistItem = {
        id: uid("ck"),
        text: action.payload.text.trim(),
        done: false,
      };
      return {
        ...state,
        cards: {
          ...state.cards,
          [card.id]: { ...card, checklist: [...card.checklist, item] },
        },
      };
    }

    case "TOGGLE_CHECKLIST_ITEM": {
      const card = state.cards[action.payload.cardId];
      if (!card) return state;
      return {
        ...state,
        cards: {
          ...state.cards,
          [card.id]: {
            ...card,
            checklist: card.checklist.map((it) =>
              it.id === action.payload.itemId ? { ...it, done: !it.done } : it,
            ),
          },
        },
      };
    }

    case "UPDATE_CHECKLIST_ITEM": {
      const card = state.cards[action.payload.cardId];
      if (!card) return state;
      return {
        ...state,
        cards: {
          ...state.cards,
          [card.id]: {
            ...card,
            checklist: card.checklist.map((it) =>
              it.id === action.payload.itemId
                ? { ...it, text: action.payload.text }
                : it,
            ),
          },
        },
      };
    }

    case "DELETE_CHECKLIST_ITEM": {
      const card = state.cards[action.payload.cardId];
      if (!card) return state;
      return {
        ...state,
        cards: {
          ...state.cards,
          [card.id]: {
            ...card,
            checklist: card.checklist.filter((it) => it.id !== action.payload.itemId),
          },
        },
      };
    }

    case "ADD_ATTACHMENT": {
      const card = state.cards[action.payload.cardId];
      if (!card) return state;
      const attachment = {
        id: uid("at"),
        name: action.payload.name,
        url: action.payload.url,
        addedAt: nowISO(),
      };
      return {
        ...state,
        cards: {
          ...state.cards,
          [card.id]: { ...card, attachments: [...card.attachments, attachment] },
        },
      };
    }

    case "DELETE_ATTACHMENT": {
      const card = state.cards[action.payload.cardId];
      if (!card) return state;
      return {
        ...state,
        cards: {
          ...state.cards,
          [card.id]: {
            ...card,
            attachments: card.attachments.filter(
              (a) => a.id !== action.payload.attachmentId,
            ),
          },
        },
      };
    }

    case "TOGGLE_CARD_LABEL": {
      const card = state.cards[action.payload.cardId];
      if (!card) return state;
      const has = card.labelIds.includes(action.payload.labelId);
      return {
        ...state,
        cards: {
          ...state.cards,
          [card.id]: {
            ...card,
            labelIds: has
              ? card.labelIds.filter((id) => id !== action.payload.labelId)
              : [...card.labelIds, action.payload.labelId],
          },
        },
      };
    }

    case "TOGGLE_CARD_ASSIGNEE": {
      const card = state.cards[action.payload.cardId];
      if (!card) return state;
      const has = card.assigneeIds.includes(action.payload.userId);
      return {
        ...state,
        cards: {
          ...state.cards,
          [card.id]: {
            ...card,
            assigneeIds: has
              ? card.assigneeIds.filter((id) => id !== action.payload.userId)
              : [...card.assigneeIds, action.payload.userId],
          },
        },
      };
    }

    case "ADD_LABEL": {
      const board = state.boards[action.payload.boardId];
      if (!board) return state;
      const id = uid("lb");
      const label = {
        id,
        boardId: board.id,
        name: action.payload.name.trim(),
        color: action.payload.color,
      };
      return {
        ...state,
        labels: { ...state.labels, [id]: label },
        boards: {
          ...state.boards,
          [board.id]: { ...board, labelIds: [...board.labelIds, id] },
        },
      };
    }

    case "UPDATE_LABEL": {
      const label = state.labels[action.payload.labelId];
      if (!label) return state;
      return {
        ...state,
        labels: {
          ...state.labels,
          [label.id]: { ...label, ...action.payload.changes },
        },
      };
    }

    case "DELETE_LABEL": {
      const label = state.labels[action.payload.labelId];
      if (!label) return state;
      const labels = { ...state.labels };
      delete labels[label.id];
      const board = state.boards[label.boardId];
      const boards = board
        ? {
            ...state.boards,
            [board.id]: {
              ...board,
              labelIds: board.labelIds.filter((id) => id !== label.id),
            },
          }
        : state.boards;
      // Remove the label from any cards that referenced it.
      const cards = { ...state.cards };
      Object.values(cards).forEach((card) => {
        if (card.labelIds.includes(label.id)) {
          cards[card.id] = {
            ...card,
            labelIds: card.labelIds.filter((id) => id !== label.id),
          };
        }
      });
      return { ...state, labels, boards, cards };
    }

    case "REPLACE_STATE":
      return action.payload.state;

    default:
      return state;
  }
}

export type { Priority };
