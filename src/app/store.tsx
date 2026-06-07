import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from "react";
import type {
  AppState,
  Board,
  BoardCover,
  Card,
  ColorToken,
  ID,
  List,
} from "@/types";
import { reducer, type Action } from "./reducer";
import { loadState, saveState } from "@/lib/storage";
import { createSeedState } from "@/lib/seed";
import {
  getOrCreateAnonymousUser,
  syncAnonymousUser,
} from "@/lib/anonymousAnimals";

/**
 * Lazily initialises state from localStorage, falling back to seeded demo
 * data on first load. The active anonymous session is merged in without
 * overwriting historical author profiles already stored in app state.
 */
function init(): AppState {
  const base = loadState() ?? createSeedState();
  const anonymousUser = getOrCreateAnonymousUser(base);
  return syncAnonymousUser(base, anonymousUser);
}

interface StoreValue {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  actions: BoundActions;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, init);

  // Debounced persistence: writing on every keystroke is wasteful, so we
  // coalesce rapid updates into a single write.
  const timeout = useRef<number | null>(null);
  useEffect(() => {
    if (timeout.current) window.clearTimeout(timeout.current);
    timeout.current = window.setTimeout(() => saveState(state), 200);
    return () => {
      if (timeout.current) window.clearTimeout(timeout.current);
    };
  }, [state]);

  // Always keep the latest state available to the flush handlers below.
  const latest = useRef(state);
  latest.current = state;

  // Persist immediately when the tab is hidden/closed to avoid losing the
  // last debounced change.
  useEffect(() => {
    const flush = () => saveState(latest.current);
    const handler = () => {
      if (document.visibilityState === "hidden") flush();
    };
    document.addEventListener("visibilitychange", handler);
    window.addEventListener("beforeunload", flush);
    return () => {
      document.removeEventListener("visibilitychange", handler);
      window.removeEventListener("beforeunload", flush);
    };
  }, []);

  const actions = useMemo(() => createActions(dispatch), [dispatch]);

  const value = useMemo<StoreValue>(
    () => ({ state, dispatch, actions }),
    [state, actions],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within a StoreProvider");
  return ctx;
}

/** Convenience hook returning just the bound action helpers. */
export function useActions(): BoundActions {
  return useStore().actions;
}

export interface BoundActions {
  addBoard: (input: { title: string; cover: BoardCover; workspaceId: ID; description?: string }) => void;
  updateBoard: (boardId: ID, changes: Partial<Pick<Board, "title" | "description" | "cover" | "starred">>) => void;
  deleteBoard: (boardId: ID) => void;
  viewBoard: (boardId: ID) => void;
  addList: (boardId: ID, title: string, color?: ColorToken) => void;
  renameList: (listId: ID, title: string) => void;
  updateList: (listId: ID, changes: Partial<Pick<List, "title" | "color">>) => void;
  deleteList: (listId: ID) => void;
  moveList: (boardId: ID, fromIndex: number, toIndex: number) => void;
  addCard: (listId: ID, title: string) => void;
  updateCard: (cardId: ID, changes: Partial<Card>) => void;
  deleteCard: (cardId: ID) => void;
  archiveCard: (cardId: ID, archived: boolean) => void;
  moveCard: (cardId: ID, toListId: ID, toIndex: number) => void;
  addComment: (cardId: ID, text: string) => void;
  deleteComment: (cardId: ID, commentId: ID) => void;
  addChecklistItem: (cardId: ID, text: string) => void;
  toggleChecklistItem: (cardId: ID, itemId: ID) => void;
  updateChecklistItem: (cardId: ID, itemId: ID, text: string) => void;
  deleteChecklistItem: (cardId: ID, itemId: ID) => void;
  addAttachment: (cardId: ID, name: string, url: string) => void;
  deleteAttachment: (cardId: ID, attachmentId: ID) => void;
  toggleCardLabel: (cardId: ID, labelId: ID) => void;
  toggleCardAssignee: (cardId: ID, userId: ID) => void;
  addLabel: (boardId: ID, name: string, color: ColorToken) => void;
  updateLabel: (labelId: ID, changes: Partial<{ name: string; color: ColorToken }>) => void;
  deleteLabel: (labelId: ID) => void;
  replaceState: (next: AppState) => void;
}

function createActions(dispatch: React.Dispatch<Action>): BoundActions {
  return {
    addBoard: (payload) => dispatch({ type: "ADD_BOARD", payload }),
    updateBoard: (boardId, changes) => dispatch({ type: "UPDATE_BOARD", payload: { boardId, changes } }),
    deleteBoard: (boardId) => dispatch({ type: "DELETE_BOARD", payload: { boardId } }),
    viewBoard: (boardId) => dispatch({ type: "VIEW_BOARD", payload: { boardId } }),
    addList: (boardId, title, color) =>
      dispatch({ type: "ADD_LIST", payload: { boardId, title, color } }),
    renameList: (listId, title) => dispatch({ type: "RENAME_LIST", payload: { listId, title } }),
    updateList: (listId, changes) =>
      dispatch({ type: "UPDATE_LIST", payload: { listId, changes } }),
    deleteList: (listId) => dispatch({ type: "DELETE_LIST", payload: { listId } }),
    moveList: (boardId, fromIndex, toIndex) => dispatch({ type: "MOVE_LIST", payload: { boardId, fromIndex, toIndex } }),
    addCard: (listId, title) => dispatch({ type: "ADD_CARD", payload: { listId, title } }),
    updateCard: (cardId, changes) => dispatch({ type: "UPDATE_CARD", payload: { cardId, changes } }),
    deleteCard: (cardId) => dispatch({ type: "DELETE_CARD", payload: { cardId } }),
    archiveCard: (cardId, archived) => dispatch({ type: "ARCHIVE_CARD", payload: { cardId, archived } }),
    moveCard: (cardId, toListId, toIndex) => dispatch({ type: "MOVE_CARD", payload: { cardId, toListId, toIndex } }),
    addComment: (cardId, text) => dispatch({ type: "ADD_COMMENT", payload: { cardId, text } }),
    deleteComment: (cardId, commentId) => dispatch({ type: "DELETE_COMMENT", payload: { cardId, commentId } }),
    addChecklistItem: (cardId, text) => dispatch({ type: "ADD_CHECKLIST_ITEM", payload: { cardId, text } }),
    toggleChecklistItem: (cardId, itemId) => dispatch({ type: "TOGGLE_CHECKLIST_ITEM", payload: { cardId, itemId } }),
    updateChecklistItem: (cardId, itemId, text) => dispatch({ type: "UPDATE_CHECKLIST_ITEM", payload: { cardId, itemId, text } }),
    deleteChecklistItem: (cardId, itemId) => dispatch({ type: "DELETE_CHECKLIST_ITEM", payload: { cardId, itemId } }),
    addAttachment: (cardId, name, url) => dispatch({ type: "ADD_ATTACHMENT", payload: { cardId, name, url } }),
    deleteAttachment: (cardId, attachmentId) => dispatch({ type: "DELETE_ATTACHMENT", payload: { cardId, attachmentId } }),
    toggleCardLabel: (cardId, labelId) => dispatch({ type: "TOGGLE_CARD_LABEL", payload: { cardId, labelId } }),
    toggleCardAssignee: (cardId, userId) => dispatch({ type: "TOGGLE_CARD_ASSIGNEE", payload: { cardId, userId } }),
    addLabel: (boardId, name, color) => dispatch({ type: "ADD_LABEL", payload: { boardId, name, color } }),
    updateLabel: (labelId, changes) => dispatch({ type: "UPDATE_LABEL", payload: { labelId, changes } }),
    deleteLabel: (labelId) => dispatch({ type: "DELETE_LABEL", payload: { labelId } }),
    replaceState: (next) => dispatch({ type: "REPLACE_STATE", payload: { state: next } }),
  };
}

export type { Action };
