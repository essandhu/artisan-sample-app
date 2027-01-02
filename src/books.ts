export interface Book {
  id: number;
  title: string;
  author: string;
  pages: number;
  pagesRead: number;
  /** The day the last page was read, as YYYY-MM-DD, or null. */
  finishedOn: string | null;
}

export interface NewBook {
  title: string;
  author: string;
  pages: number;
}

export type Status = "to-read" | "reading" | "finished";
export type Filter = Status | "all";

export function statusOf(book: Book): Status {
  if (book.finishedOn !== null) return "finished";
  return book.pagesRead > 0 ? "reading" : "to-read";
}

export function addBook(books: Book[], { title, author, pages }: NewBook): Book[] {
  const id = Math.max(0, ...books.map((book) => book.id)) + 1;
  return [...books, { id, title, author, pages, pagesRead: 0, finishedOn: null }];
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

/** The books with this status whose title or author contains the search text. */
export function visibleBooks(books: Book[], filter: Filter, search = ""): Book[] {
  const text = search.trim().toLowerCase();
  return books.filter(
    (book) =>
      (filter === "all" || statusOf(book) === filter) &&
      [book.title, book.author].some((field) => field.toLowerCase().includes(text)),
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
