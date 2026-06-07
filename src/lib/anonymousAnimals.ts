import type { AppState, ColorToken, User } from "@/types";
import { LABEL_COLORS } from "./constants";
import { uid } from "./utils";

/**
 * Persisted separately from app state so the active session survives board
 * data resets. Historical authors live in app state and are never overwritten.
 */
export const ANONYMOUS_ANIMAL_KEY = "abyss-board.anonymousAnimal";

/** Id used by demo seed data and the first anonymous session on a fresh install. */
export const ANONYMOUS_USER_ID = "u_anonymous";

export const ANONYMOUS_ANIMALS = [
  "alligator",
  "anteater",
  "armadillo",
  "auroch",
  "axolotl",
  "badger",
  "bat",
  "bear",
  "beaver",
  "blobfish",
  "buffalo",
  "camel",
  "chameleon",
  "cheetah",
  "chipmunk",
  "chinchilla",
  "chupacabra",
  "cormorant",
  "coyote",
  "crow",
  "dingo",
  "dinosaur",
  "dog",
  "dolphin",
  "dragon",
  "duck",
  "dumbooctopus",
  "elephant",
  "ferret",
  "fox",
  "frog",
  "giraffe",
  "goose",
  "gopher",
  "grizzly",
  "hamster",
  "hedgehog",
  "hippo",
  "hyena",
  "jackal",
  "jackalope",
  "ibex",
  "ifrit",
  "iguana",
  "kangaroo",
  "kiwi",
  "koala",
  "kraken",
  "lemur",
  "leopard",
  "liger",
  "lion",
  "llama",
  "manatee",
  "mink",
  "monkey",
  "moose",
  "narwhal",
  "nyancat",
  "orangutan",
  "otter",
  "panda",
  "penguin",
  "platypus",
  "python",
  "pumpkin",
  "quagga",
  "quokka",
  "rabbit",
  "raccoon",
  "rhino",
  "sheep",
  "shrew",
  "skunk",
  "slowloris",
  "squirrel",
  "tiger",
  "turtle",
  "unicorn",
  "walrus",
  "wolf",
  "wolverine",
  "wombat",
] as const;

export type AnonymousAnimal = (typeof ANONYMOUS_ANIMALS)[number];

interface StoredAnonymousIdentity {
  userId?: string;
  animal: AnonymousAnimal;
}

export function animalAvatarUrl(animal: string): string {
  return `https://ssl.gstatic.com/docs/common/profile/${animal}_lg.png`;
}

export function animalDisplayName(animal: string): string {
  const label = animal.charAt(0).toUpperCase() + animal.slice(1);
  return `Anonymous ${label}`;
}

/** Deterministic accent color for avatar fallbacks when the image fails to load. */
function colorForAnimal(animal: string): ColorToken {
  let hash = 0;
  for (let i = 0; i < animal.length; i++) {
    hash = (hash + animal.charCodeAt(i) * (i + 1)) % LABEL_COLORS.length;
  }
  return LABEL_COLORS[hash];
}

export function createUserFromAnimal(id: string, animal: AnonymousAnimal | string): User {
  return {
    id,
    name: animalDisplayName(animal),
    email: `${animal}@email.com`,
    color: colorForAnimal(animal),
    animal,
    avatarUrl: animalAvatarUrl(animal),
  };
}

function pickRandomAnimal(): AnonymousAnimal {
  const index = Math.floor(Math.random() * ANONYMOUS_ANIMALS.length);
  return ANONYMOUS_ANIMALS[index];
}

function loadStoredIdentity(): StoredAnonymousIdentity | null {
  try {
    const raw = localStorage.getItem(ANONYMOUS_ANIMAL_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { userId?: string; animal?: string };
    if (
      parsed?.animal &&
      ANONYMOUS_ANIMALS.includes(parsed.animal as AnonymousAnimal)
    ) {
      return {
        userId: parsed.userId,
        animal: parsed.animal as AnonymousAnimal,
      };
    }
  } catch {
    /* ignore */
  }
  return null;
}

function saveStoredIdentity(identity: StoredAnonymousIdentity): void {
  try {
    localStorage.setItem(ANONYMOUS_ANIMAL_KEY, JSON.stringify(identity));
  } catch {
    /* ignore */
  }
}

/** Picks a new session id without clobbering historical anonymous authors. */
function createNewSessionUserId(state: AppState): string {
  if (!state.users[ANONYMOUS_USER_ID]) {
    return ANONYMOUS_USER_ID;
  }

  let id: string;
  do {
    id = uid("u_anon");
  } while (state.users[id]);
  return id;
}

/**
 * Returns the browser's active anonymous session user. User profiles in app
 * state are the source of truth for authorship; this only decides who "you"
 * are right now.
 */
export function getOrCreateAnonymousUser(state: AppState): User {
  const stored = loadStoredIdentity();

  if (stored) {
    const userId = stored.userId ?? ANONYMOUS_USER_ID;
    const existing = state.users[userId];
    if (existing) {
      if (!stored.userId) {
        saveStoredIdentity({ userId, animal: stored.animal });
      }
      return existing;
    }
    const user = createUserFromAnimal(userId, stored.animal);
    if (!stored.userId) {
      saveStoredIdentity({ userId, animal: stored.animal });
    }
    return user;
  }

  const userId = createNewSessionUserId(state);
  const animal = pickRandomAnimal();
  saveStoredIdentity({ userId, animal });
  return createUserFromAnimal(userId, animal);
}

/** Demo board members — fixed animals so seed data stays reproducible. */
export const DEMO_ANIMAL_MEMBERS = ["panda", "otter", "fox"] as const satisfies readonly AnonymousAnimal[];

export function createDemoAnonymousUsers(): User[] {
  return DEMO_ANIMAL_MEMBERS.map((animal) => createUserFromAnimal(`u_${animal}`, animal));
}

const LEGACY_CURRENT_USER_ID = "u_you";

/**
 * Ensures the active session user exists in app state and migrates legacy
 * "You" / u_you references. Never overwrites existing user records — authorship
 * must stay stable even when the session animal key is cleared.
 */
export function syncAnonymousUser(state: AppState, sessionUser: User): AppState {
  const users = { ...state.users };
  if (!users[sessionUser.id]) {
    users[sessionUser.id] = sessionUser;
  }
  delete users[LEGACY_CURRENT_USER_ID];

  const remapId = (id: string): string =>
    id === LEGACY_CURRENT_USER_ID ? sessionUser.id : id;

  const boards = { ...state.boards };
  for (const boardId of Object.keys(boards)) {
    const board = boards[boardId];
    boards[boardId] = {
      ...board,
      memberIds: [...new Set(board.memberIds.map(remapId))],
      activity: board.activity.map((entry) => ({
        ...entry,
        userId: remapId(entry.userId),
      })),
    };
  }

  const cards = { ...state.cards };
  for (const cardId of Object.keys(cards)) {
    const card = cards[cardId];
    cards[cardId] = {
      ...card,
      assigneeIds: card.assigneeIds.map(remapId),
      comments: card.comments.map((c) => ({
        ...c,
        authorId: remapId(c.authorId),
      })),
    };
  }

  return {
    ...state,
    users,
    boards,
    cards,
    currentUserId: sessionUser.id,
  };
}
