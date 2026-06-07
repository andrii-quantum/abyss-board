import type { ColorToken, Priority } from "@/types";

export const STORAGE_KEY = "abyss-board.state.v1";
export const THEME_KEY = "abyss-board.theme";
export const SCHEMA_VERSION = 1;

/** Color token -> tailwind class fragments used across the UI. */
export const COLOR_STYLES: Record<
  ColorToken,
  { bg: string; text: string; dot: string; soft: string; ring: string }
> = {
  slate: {
    bg: "bg-slate-500",
    text: "text-slate-700 dark:text-slate-200",
    dot: "bg-slate-500",
    soft: "bg-slate-100 text-slate-700 dark:bg-slate-700/60 dark:text-slate-200",
    ring: "ring-slate-400",
  },
  red: {
    bg: "bg-red-500",
    text: "text-red-700 dark:text-red-300",
    dot: "bg-red-500",
    soft: "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300",
    ring: "ring-red-400",
  },
  orange: {
    bg: "bg-orange-500",
    text: "text-orange-700 dark:text-orange-300",
    dot: "bg-orange-500",
    soft: "bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300",
    ring: "ring-orange-400",
  },
  amber: {
    bg: "bg-amber-500",
    text: "text-amber-700 dark:text-amber-300",
    dot: "bg-amber-500",
    soft: "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300",
    ring: "ring-amber-400",
  },
  green: {
    bg: "bg-green-500",
    text: "text-green-700 dark:text-green-300",
    dot: "bg-green-500",
    soft: "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-300",
    ring: "ring-green-400",
  },
  teal: {
    bg: "bg-teal-500",
    text: "text-teal-700 dark:text-teal-300",
    dot: "bg-teal-500",
    soft: "bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300",
    ring: "ring-teal-400",
  },
  sky: {
    bg: "bg-sky-500",
    text: "text-sky-700 dark:text-sky-300",
    dot: "bg-sky-500",
    soft: "bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300",
    ring: "ring-sky-400",
  },
  blue: {
    bg: "bg-blue-500",
    text: "text-blue-700 dark:text-blue-300",
    dot: "bg-blue-500",
    soft: "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300",
    ring: "ring-blue-400",
  },
  indigo: {
    bg: "bg-indigo-500",
    text: "text-indigo-700 dark:text-indigo-300",
    dot: "bg-indigo-500",
    soft: "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300",
    ring: "ring-indigo-400",
  },
  purple: {
    bg: "bg-purple-500",
    text: "text-purple-700 dark:text-purple-300",
    dot: "bg-purple-500",
    soft: "bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300",
    ring: "ring-purple-400",
  },
  pink: {
    bg: "bg-pink-500",
    text: "text-pink-700 dark:text-pink-300",
    dot: "bg-pink-500",
    soft: "bg-pink-100 text-pink-700 dark:bg-pink-500/20 dark:text-pink-300",
    ring: "ring-pink-400",
  },
};

export const LABEL_COLORS: ColorToken[] = [
  "green",
  "teal",
  "sky",
  "blue",
  "indigo",
  "purple",
  "pink",
  "red",
  "orange",
  "amber",
  "slate",
];

/** Pastel column backgrounds for Kanban lists (light + dark). */
export const LIST_COLUMN_STYLES: Record<ColorToken, string> = {
  slate: "bg-slate-200/70 dark:bg-slate-800/70",
  red: "bg-red-100/90 dark:bg-red-950/50",
  orange: "bg-orange-100/90 dark:bg-orange-950/50",
  amber: "bg-amber-100/90 dark:bg-amber-950/50",
  green: "bg-green-100/90 dark:bg-green-950/50",
  teal: "bg-teal-100/90 dark:bg-teal-950/50",
  sky: "bg-sky-100/90 dark:bg-sky-950/50",
  blue: "bg-blue-100/90 dark:bg-blue-950/50",
  indigo: "bg-indigo-100/90 dark:bg-indigo-950/50",
  purple: "bg-purple-100/90 dark:bg-purple-950/50",
  pink: "bg-pink-100/90 dark:bg-pink-950/50",
};

export const DEFAULT_LIST_COLOR: ColorToken = "slate";

export const LIST_COLORS: ColorToken[] = LABEL_COLORS;

/** Board cover presets, referenced by key from `BoardCover.value`. */
export const COVER_PRESETS: Record<string, string> = {
  ocean: "bg-gradient-to-br from-sky-500 to-blue-700",
  sunset: "bg-gradient-to-br from-orange-400 via-pink-500 to-purple-600",
  forest: "bg-gradient-to-br from-emerald-400 to-teal-700",
  grape: "bg-gradient-to-br from-violet-500 to-fuchsia-600",
  midnight: "bg-gradient-to-br from-slate-700 to-slate-900",
  flamingo: "bg-gradient-to-br from-pink-400 to-rose-600",
  citrus: "bg-gradient-to-br from-amber-400 to-orange-600",
  aurora: "bg-gradient-to-br from-cyan-400 via-indigo-500 to-purple-600",
  blue: "bg-blue-600",
  green: "bg-emerald-600",
  purple: "bg-purple-600",
  red: "bg-rose-600",
};

export const COVER_KEYS = Object.keys(COVER_PRESETS);

export const PRIORITY_META: Record<
  Priority,
  { label: string; color: ColorToken; weight: number }
> = {
  low: { label: "Low", color: "slate", weight: 1 },
  medium: { label: "Medium", color: "sky", weight: 2 },
  high: { label: "High", color: "orange", weight: 3 },
  urgent: { label: "Urgent", color: "red", weight: 4 },
};

export const PRIORITIES: Priority[] = ["low", "medium", "high", "urgent"];
