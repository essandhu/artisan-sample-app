import type { Book } from "./books.ts";

const key = "reading-list";

/** Returns the saved books, leaving out anything that is not a valid book. */
export function loadBooks(): Book[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (!Array.isArray(saved)) return [];
    // Books saved before there were tags have none.
    return saved.filter(isSavedBook).map((book) => ({ ...book, tags: book.tags ?? [] }));
  } catch {
    return [];
  }
}

/** Returns false when the browser refuses, for example because storage is full or blocked. */
export function saveBooks(books: Book[]): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(books));
    return true;
  } catch {
    return false;
  }
}

/** Calls back when another tab saves the list. Returns a function that stops listening. */
export function onSavedElsewhere(callback: () => void): () => void {
  function listen(event: StorageEvent) {
    // The key is null when the other tab cleared all storage.
    if (event.key === key || event.key === null) callback();
  }
  window.addEventListener("storage", listen);
  return () => {
    window.removeEventListener("storage", listen);
  };
}

type SavedBook = Omit<Book, "tags"> & { tags?: string[] };

function isSavedBook(value: unknown): value is SavedBook {
  if (typeof value !== "object" || value === null) return false;
  const book = value as Record<keyof Book, unknown>;
  return (
    Number.isInteger(book.id) &&
    typeof book.title === "string" &&
    typeof book.author === "string" &&
    isCount(book.pages) &&
    book.pages > 0 &&
    isCount(book.pagesRead) &&
    book.pagesRead <= book.pages &&
    (book.finishedOn === null || isDay(book.finishedOn)) &&
    (book.tags === undefined || isTextList(book.tags))
  );
}

function isTextList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function isDay(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(value))
  );
}
