export interface Book {
  id: number;
  title: string;
  author: string;
  pages: number;
  pagesRead: number;
  /** The day the last page was read, as YYYY-MM-DD, or null. */
  finishedOn: string | null;
  tags: string[];
}

export interface NewBook {
  title: string;
  author: string;
  pages: number;
  tags: string[];
}

export type Status = "to-read" | "reading" | "finished";
export type Filter = Status | "all";

export function statusOf(book: Book): Status {
  if (book.finishedOn !== null) return "finished";
  return book.pagesRead > 0 ? "reading" : "to-read";
}

/** Tidies spaces, and drops empty tags and repeats. Of two repeats, the first spelling stays. */
function cleanTags(tags: string[]): string[] {
  const byKey = new Map<string, string>();
  for (const tag of tags) {
    const clean = tag.trim().replace(/\s+/g, " ");
    const key = clean.toLowerCase();
    if (clean !== "" && !byKey.has(key)) byKey.set(key, clean);
  }
  return [...byKey.values()];
}

/** Every tag in use, once each, in alphabetical order. */
export function allTags(books: Book[]): string[] {
  return cleanTags(books.flatMap((book) => book.tags)).sort((a, b) => a.localeCompare(b));
}

export function hasTag(book: Book, tag: string): boolean {
  return book.tags.some((own) => own.toLowerCase() === tag.toLowerCase());
}

export function addBook(books: Book[], { title, author, pages, tags }: NewBook): Book[] {
  const id = Math.max(0, ...books.map((book) => book.id)) + 1;
  const book = { id, title, author, pages, pagesRead: 0, finishedOn: null, tags: cleanTags(tags) };
  return [...books, book];
}

export function removeBook(books: Book[], id: number): Book[] {
  return books.filter((book) => book.id !== id);
}

export function setPagesRead(books: Book[], id: number, pagesRead: number, today: string): Book[] {
  return books.map((book) => {
    if (book.id !== id) return book;
    if (pagesRead === book.pages && book.finishedOn === null) {
      return { ...book, pagesRead, finishedOn: today };
    }
    return { ...book, pagesRead };
  });
}

/** The books with the chosen status and tag. A null tag shows books with any tags or none. */
export function visibleBooks(books: Book[], filter: Filter, tag: string | null = null): Book[] {
  return books.filter(
    (book) =>
      (filter === "all" || statusOf(book) === filter) && (tag === null || hasTag(book, tag)),
  );
}

export function summarize(books: Book[]): string {
  const finished = visibleBooks(books, "finished").length;
  const pagesRead = books.reduce((total, book) => total + book.pagesRead, 0);
  return `${count(books.length, "book")}, ${finished} finished, ${count(pagesRead, "page")} read`;
}

function count(amount: number, noun: string): string {
  return `${amount.toLocaleString("en")} ${noun}${amount === 1 ? "" : "s"}`;
}
