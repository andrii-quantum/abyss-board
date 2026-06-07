/** Tiny className combiner (avoids pulling in clsx/cn for a single use case). */
export function cx(
  ...parts: Array<string | false | null | undefined>
): string {
  return parts.filter(Boolean).join(" ");
}

/** Generates a reasonably unique id without an external dependency. */
export function uid(prefix = "id"): string {
  const rand = Math.random().toString(36).slice(2, 9);
  const time = Date.now().toString(36).slice(-4);
  return `${prefix}_${time}${rand}`;
}

export function nowISO(): string {
  return new Date().toISOString();
}

/** Parses user input into an absolute http(s) URL, or null when invalid. */
export function normalizeExternalUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    const url = new URL(withProtocol);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.href;
  } catch {
    return null;
  }
}

/** Resolves a stored attachment to the link users should open. */
export function getAttachmentLink(attachment: { name: string; url: string }): string {
  if (/^https?:\/\//i.test(attachment.url)) return attachment.url;
  if (/^https?:\/\//i.test(attachment.name)) return attachment.name;
  return attachment.url;
}

/** Immutable array move helper used for drag-and-drop reordering fallbacks. */
export function arrayMove<T>(arr: T[], from: number, to: number): T[] {
  const copy = arr.slice();
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function startOfDay(d: Date): Date {
  const copy = new Date(d);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

export type DueStatus = "overdue" | "today" | "soon" | "upcoming" | "none";

export function getDueStatus(due: string | null): DueStatus {
  if (!due) return "none";
  const dueDate = startOfDay(new Date(due)).getTime();
  const today = startOfDay(new Date()).getTime();
  if (dueDate < today) return "overdue";
  if (dueDate === today) return "today";
  if (dueDate - today <= 2 * DAY_MS) return "soon";
  return "upcoming";
}

/** Formats a date as e.g. "Jun 12" or "Jun 12, 2027" if not current year. */
export function formatDueDate(due: string): string {
  const date = new Date(due);
  const sameYear = date.getFullYear() === new Date().getFullYear();
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
  });
}

/** Relative time formatter ("just now", "3h ago", "2d ago"). */
export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const sec = Math.round(diff / 1000);
  if (sec < 45) return "just now";
  const min = Math.round(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.round(hr / 24);
  if (day < 30) return `${day}d ago`;
  const month = Math.round(day / 30);
  if (month < 12) return `${month}mo ago`;
  return `${Math.round(month / 12)}y ago`;
}

/** Format an ISO date as a date input value (yyyy-mm-dd) in local time. */
export function toDateInputValue(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  const tzOffset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tzOffset).toISOString().slice(0, 10);
}

export function fromDateInputValue(value: string): string | null {
  if (!value) return null;
  // Interpret as local midnight.
  return new Date(`${value}T00:00:00`).toISOString();
}
