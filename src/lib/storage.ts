import type { AppState } from "@/types";
import { SCHEMA_VERSION, STORAGE_KEY } from "./constants";

/**
 * localStorage persistence helpers. All access is wrapped in try/catch so the
 * app degrades gracefully in private-mode browsers or when storage is full.
 */

export function loadState(): AppState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || typeof parsed !== "object") return null;
    // Discard incompatible persisted data from older schema versions.
    if (parsed.version !== SCHEMA_VERSION) return null;
    return parsed;
  } catch (err) {
    console.warn("Abyss Board: failed to read persisted state.", err);
    return null;
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn("Abyss Board: failed to persist state.", err);
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.warn("Abyss Board: failed to clear persisted state.", err);
  }
}
