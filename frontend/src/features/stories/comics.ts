import type { CompanionId } from "../../content/companions";
import source from "./books.json";

export type Panel = {
  text: string;
  kind: "caption" | "speech" | "choice" | "letter";
  deferred?: boolean;
  branch?: number;
  options?: string[];
};
export type Book = {
  id: CompanionId;
  title: string;
  chapters: { title: string; panels: Panel[] }[];
  memories: string[];
};
export const books = source as Book[];
export const bookFor = (id: CompanionId) => books.find((b) => b.id === id)!;
export function panelVisible(panel: Panel, choice?: number) {
  return panel.deferred
    ? choice === undefined
    : panel.branch == null || panel.branch === choice;
}
export function visiblePanels(book: Book, chapter: number, choice?: number) {
  return book.chapters[chapter].panels.flatMap((panel, index) =>
    panelVisible(panel, choice) ? [{ panel, index }] : [],
  );
}
