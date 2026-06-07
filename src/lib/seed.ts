import type {
  AppState,
  Board,
  Card,
  ID,
  Label,
  List,
  User,
  Workspace,
} from "@/types";
import { SCHEMA_VERSION } from "./constants";
import {
  ANONYMOUS_USER_ID,
  createDemoAnonymousUsers,
} from "./anonymousAnimals";

/**
 * Builds the initial demo dataset shown on first load. Timestamps are spread
 * across the past few days so the activity log and "recent" sorting look
 * realistic.
 */

function daysAgo(days: number, hour = 9): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

function inDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(12, 0, 0, 0);
  return d.toISOString();
}

export function createSeedState(): AppState {
  const demoUsers = createDemoAnonymousUsers();
  const [panda, otter, fox] = demoUsers;
  const users: User[] = demoUsers;

  const workspace: Workspace = {
    id: "ws_main",
    name: "Abyss Product Team",
    description: "Design, build and ship.",
    createdAt: daysAgo(40),
  };

  // ---- Product Roadmap board ----------------------------------------------
  const labels: Label[] = [
    { id: "lb_design", boardId: "b_roadmap", name: "Design", color: "purple" },
    { id: "lb_eng", boardId: "b_roadmap", name: "Engineering", color: "blue" },
    { id: "lb_bug", boardId: "b_roadmap", name: "Bug", color: "red" },
    { id: "lb_research", boardId: "b_roadmap", name: "Research", color: "amber" },
    { id: "lb_quick", boardId: "b_roadmap", name: "Quick win", color: "green" },
  ];

  const cards: Card[] = [];
  const lists: List[] = [];

  function makeCard(partial: Partial<Card> & { id: ID; listId: ID; title: string }): Card {
    const card: Card = {
      description: "",
      labelIds: [],
      checklist: [],
      dueDate: null,
      priority: null,
      assigneeIds: [],
      comments: [],
      attachments: [],
      archived: false,
      boardId: "b_roadmap",
      createdAt: daysAgo(10),
      updatedAt: daysAgo(2),
      ...partial,
    } as Card;
    cards.push(card);
    return card;
  }

  makeCard({
    id: "c_onboarding",
    listId: "l_backlog",
    title: "Redesign onboarding flow",
    description:
      "Reduce signup friction. Aim for a 3-step flow with progress indicator and social login.",
    labelIds: ["lb_design", "lb_research"],
    priority: "high",
    assigneeIds: [panda.id],
    dueDate: inDays(5),
    checklist: [
      { id: "ck1", text: "Audit current funnel", done: true },
      { id: "ck2", text: "Sketch new screens", done: true },
      { id: "ck3", text: "Usability test with 5 users", done: false },
    ],
    comments: [
      {
        id: "cm1",
        authorId: otter.id,
        text: "Drop-off is highest on the email verification step.",
        createdAt: daysAgo(3, 14),
      },
    ],
  });

  makeCard({
    id: "c_darkmode",
    listId: "l_backlog",
    title: "Dark mode across the app",
    labelIds: ["lb_eng", "lb_quick"],
    priority: "medium",
    assigneeIds: [ANONYMOUS_USER_ID],
  });

  makeCard({
    id: "c_search",
    listId: "l_backlog",
    title: "Global search with keyboard shortcuts",
    description: "Cmd+K palette to jump to any board or card.",
    labelIds: ["lb_eng"],
    priority: "low",
  });

  makeCard({
    id: "c_perf",
    listId: "l_progress",
    title: "Improve board load performance",
    description: "Virtualize long lists and memoize card rendering.",
    labelIds: ["lb_eng"],
    priority: "high",
    assigneeIds: [otter.id],
    dueDate: inDays(1),
    checklist: [
      { id: "ck4", text: "Profile re-renders", done: true },
      { id: "ck5", text: "Add memoization", done: false },
    ],
  });

  makeCard({
    id: "c_emptystates",
    listId: "l_progress",
    title: "Polish empty states",
    labelIds: ["lb_design", "lb_quick"],
    priority: "medium",
    assigneeIds: [fox.id],
    dueDate: daysAgo(1),
  });

  makeCard({
    id: "c_crash",
    listId: "l_review",
    title: "Fix crash when deleting last list",
    labelIds: ["lb_bug"],
    priority: "urgent",
    assigneeIds: [ANONYMOUS_USER_ID],
    comments: [
      {
        id: "cm2",
        authorId: fox.id,
        text: "Reproduced on Safari. Stack trace attached.",
        createdAt: daysAgo(1, 11),
      },
    ],
  });

  makeCard({
    id: "c_brand",
    listId: "l_done",
    title: "Finalize brand colors & typography",
    labelIds: ["lb_design"],
    priority: "medium",
    assigneeIds: [panda.id],
  });

  makeCard({
    id: "c_setup",
    listId: "l_done",
    title: "Set up CI/CD pipeline",
    labelIds: ["lb_eng"],
    assigneeIds: [otter.id],
  });

  lists.push(
    { id: "l_backlog", boardId: "b_roadmap", title: "Backlog", cardIds: ["c_onboarding", "c_darkmode", "c_search"], color: "slate" },
    { id: "l_progress", boardId: "b_roadmap", title: "In Progress", cardIds: ["c_perf", "c_emptystates"], color: "blue" },
    { id: "l_review", boardId: "b_roadmap", title: "In Review", cardIds: ["c_crash"], color: "amber" },
    { id: "l_done", boardId: "b_roadmap", title: "Done", cardIds: ["c_brand", "c_setup"], color: "green" },
  );

  const roadmap: Board = {
    id: "b_roadmap",
    workspaceId: "ws_main",
    title: "Product Roadmap",
    description: "Everything we're shipping this quarter.",
    cover: { type: "gradient", value: "aurora" },
    listIds: ["l_backlog", "l_progress", "l_review", "l_done"],
    labelIds: labels.map((l) => l.id),
    memberIds: [ANONYMOUS_USER_ID, panda.id, otter.id, fox.id],
    starred: true,
    activity: [
      {
        id: "ac1",
        type: "board_created",
        message: "created this board",
        userId: ANONYMOUS_USER_ID,
        createdAt: daysAgo(30),
      },
      {
        id: "ac2",
        type: "card_created",
        message: 'added "Fix crash when deleting last list"',
        userId: fox.id,
        createdAt: daysAgo(1, 10),
        cardId: "c_crash",
      },
    ],
    createdAt: daysAgo(30),
    updatedAt: daysAgo(0),
    lastViewedAt: daysAgo(0),
  };

  // ---- Marketing board (lighter content for variety) ----------------------
  const marketing: Board = {
    id: "b_marketing",
    workspaceId: "ws_main",
    title: "Marketing Launch",
    description: "Go-to-market plan for v2.",
    cover: { type: "gradient", value: "sunset" },
    listIds: ["l_ideas", "l_writing", "l_scheduled"],
    labelIds: [],
    memberIds: [ANONYMOUS_USER_ID, fox.id],
    starred: false,
    activity: [
      {
        id: "ac3",
        type: "board_created",
        message: "created this board",
        userId: fox.id,
        createdAt: daysAgo(12),
      },
    ],
    createdAt: daysAgo(12),
    updatedAt: daysAgo(4),
    lastViewedAt: daysAgo(4),
  };

  lists.push(
    { id: "l_ideas", boardId: "b_marketing", title: "Ideas", cardIds: ["c_launchpost", "c_webinar"], color: "purple" },
    { id: "l_writing", boardId: "b_marketing", title: "Drafting", cardIds: ["c_changelog"], color: "pink" },
    { id: "l_scheduled", boardId: "b_marketing", title: "Scheduled", cardIds: [], color: "teal" },
  );

  cards.push(
    {
      id: "c_launchpost",
      listId: "l_ideas",
      boardId: "b_marketing",
      title: "Launch announcement blog post",
      description: "",
      labelIds: [],
      checklist: [],
      dueDate: inDays(7),
      priority: "medium",
      assigneeIds: [fox.id],
      comments: [],
      attachments: [],
      archived: false,
      createdAt: daysAgo(10),
      updatedAt: daysAgo(5),
    },
    {
      id: "c_webinar",
      listId: "l_ideas",
      boardId: "b_marketing",
      title: "Host a product webinar",
      description: "",
      labelIds: [],
      checklist: [],
      dueDate: null,
      priority: "low",
      assigneeIds: [],
      comments: [],
      attachments: [],
      archived: false,
      createdAt: daysAgo(9),
      updatedAt: daysAgo(9),
    },
    {
      id: "c_changelog",
      listId: "l_writing",
      boardId: "b_marketing",
      title: "Write v2 changelog",
      description: "",
      labelIds: [],
      checklist: [],
      dueDate: null,
      priority: null,
      assigneeIds: [ANONYMOUS_USER_ID],
      comments: [],
      attachments: [],
      archived: false,
      createdAt: daysAgo(6),
      updatedAt: daysAgo(2),
    },
  );

  const state: AppState = {
    users: keyBy(users),
    currentUserId: ANONYMOUS_USER_ID,
    workspaces: keyBy([workspace]),
    boards: keyBy([roadmap, marketing]),
    lists: keyBy(lists),
    cards: keyBy(cards),
    labels: keyBy(labels),
    version: SCHEMA_VERSION,
  };

  return state;
}

function keyBy<T extends { id: ID }>(items: T[]): Record<ID, T> {
  return items.reduce<Record<ID, T>>((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {});
}
