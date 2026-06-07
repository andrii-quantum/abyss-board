/**
 * Core domain model for the Abyss Board Kanban app.
 *
 * The state is stored in a lightly-normalized shape: boards, lists and cards
 * are keyed by id, and ordering is expressed through explicit id arrays
 * (`board.listIds`, `list.cardIds`). This keeps drag-and-drop reordering and
 * persistence simple and predictable.
 */

export type ID = string;

export type Priority = "low" | "medium" | "high" | "urgent";

/** Tailwind-friendly named colors used for labels, covers and avatars. */
export type ColorToken =
  | "slate"
  | "red"
  | "orange"
  | "amber"
  | "green"
  | "teal"
  | "sky"
  | "blue"
  | "indigo"
  | "purple"
  | "pink";

/** Predefined board cover backgrounds (solid colors or gradients). */
export type BoardCover = {
  type: "color" | "gradient";
  /** A key into the COVER_PRESETS map in lib/constants. */
  value: string;
};

export interface User {
  id: ID;
  name: string;
  email: string;
  /** Color token used when the avatar image is unavailable. */
  color: ColorToken;
  /** Google Docs anonymous animal key, e.g. "panda". */
  animal?: string;
  /** Profile image from Google's anonymous animal CDN. */
  avatarUrl?: string;
}

export interface Workspace {
  id: ID;
  name: string;
  /** Short description shown in the sidebar / dashboard. */
  description?: string;
  createdAt: string;
}

export interface Label {
  id: ID;
  boardId: ID;
  name: string;
  color: ColorToken;
}

export interface ChecklistItem {
  id: ID;
  text: string;
  done: boolean;
}

export interface Comment {
  id: ID;
  authorId: ID;
  text: string;
  createdAt: string;
}

export interface Attachment {
  id: ID;
  /** Display label; for URL attachments this matches `url`. */
  name: string;
  url: string;
  addedAt: string;
}

export type ActivityType =
  | "board_created"
  | "list_created"
  | "card_created"
  | "card_moved"
  | "card_updated"
  | "card_archived"
  | "card_deleted"
  | "comment_added"
  | "member_added";

export interface ActivityLog {
  id: ID;
  type: ActivityType;
  /** Human readable, pre-formatted message. */
  message: string;
  userId: ID;
  createdAt: string;
  cardId?: ID;
}

export interface Card {
  id: ID;
  listId: ID;
  boardId: ID;
  title: string;
  description: string;
  labelIds: ID[];
  checklist: ChecklistItem[];
  dueDate: string | null;
  priority: Priority | null;
  assigneeIds: ID[];
  comments: Comment[];
  attachments: Attachment[];
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface List {
  id: ID;
  boardId: ID;
  title: string;
  cardIds: ID[];
  /** Column background color; `slate` when omitted (legacy persisted data). */
  color?: ColorToken;
}

export interface Board {
  id: ID;
  workspaceId: ID;
  title: string;
  description?: string;
  cover: BoardCover;
  listIds: ID[];
  labelIds: ID[];
  memberIds: ID[];
  starred: boolean;
  activity: ActivityLog[];
  createdAt: string;
  updatedAt: string;
  /** ISO timestamp of last time the board was opened (for "Recent"). */
  lastViewedAt: string | null;
}

/** The full persisted application state. */
export interface AppState {
  users: Record<ID, User>;
  currentUserId: ID;
  workspaces: Record<ID, Workspace>;
  boards: Record<ID, Board>;
  lists: Record<ID, List>;
  cards: Record<ID, Card>;
  labels: Record<ID, Label>;
  /** Schema version, used to invalidate incompatible persisted data. */
  version: number;
}

/** Active board filters used by the filtering feature. */
export interface BoardFilters {
  search: string;
  labelIds: ID[];
  assigneeIds: ID[];
  /** "overdue" | "today" | "week" | "none" | null (no due-date filter). */
  due: "overdue" | "today" | "week" | "none" | null;
  priorities: Priority[];
}
