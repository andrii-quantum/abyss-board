import type { ColorToken, List } from "@/types";
import { DEFAULT_LIST_COLOR, LIST_COLUMN_STYLES } from "./constants";

export function getListColor(list: List): ColorToken {
  return list.color ?? DEFAULT_LIST_COLOR;
}

export function getListColumnClass(color: ColorToken): string {
  return LIST_COLUMN_STYLES[color];
}

export function getListColumnClassFromList(list: List): string {
  return getListColumnClass(getListColor(list));
}
