import { describe, expect, it } from "vitest";
import {
  addBook,
  removeBook,
  setPagesRead,
  statusOf,
  summarize,
  visibleBooks,
  type Book,
} from "../src/books.ts";

const today = "2026-03-14";

function book(changes: Partial<Book> = {}): Book {
  return {
    id: 1,
    title: "Emma",
    author: "Jane Austen",
    pages: 474,
    pagesRead: 0,
    finishedOn: null,
    ...changes,
  };
}

describe("addBook", () => {
  it("adds an unread book with an id no other book has", () => {
    const books = addBook([book({ id: 7 })], {
      title: "Dune",
      author: "Frank Herbert",
      pages: 612,
    });
    expect(books).toEqual([
      book({ id: 7 }),
      {
        id: 8,
        title: "Dune",
        author: "Frank Herbert",
        pages: 612,
        pagesRead: 0,
        finishedOn: null,
      },
    ]);
  });
});

describe("removeBook", () => {
  it("removes only the chosen book", () => {
    expect(removeBook([book(), book({ id: 2 })], 1)).toEqual([book({ id: 2 })]);
  });
});

describe("setPagesRead", () => {
  it("changes only the chosen book", () => {
    const books = setPagesRead([book(), book({ id: 2 })], 2, 100, today);
    expect(books).toEqual([book(), book({ id: 2, pagesRead: 100 })]);
  });

  it("records the day the last page is read", () => {
    expect(setPagesRead([book({ pagesRead: 400 })], 1, 474, today)).toEqual([
      book({ pagesRead: 474, finishedOn: today }),
    ]);
  });

  it("keeps the first finish date when a finished book is saved again", () => {
    const finished = book({ pagesRead: 474, finishedOn: "2026-01-02" });
    expect(setPagesRead([finished], 1, 474, today)).toEqual([finished]);
  });
});

describe("statusOf", () => {
  it.each([
    ["to-read", book()],
    ["reading", book({ pagesRead: 1 })],
    ["finished", book({ pagesRead: 474, finishedOn: today })],
  ])("is %s", (status, value) => {
    expect(statusOf(value)).toBe(status);
  });
});

describe("visibleBooks", () => {
  const unread = book();
  const started = book({ id: 2, pagesRead: 10 });
  const finished = book({ id: 3, pagesRead: 474, finishedOn: today });
  const books = [unread, started, finished];

  it("shows every book by default", () => {
    expect(visibleBooks(books, "all")).toEqual(books);
  });

  it.each([
    ["to-read" as const, unread],
    ["reading" as const, started],
    ["finished" as const, finished],
  ])("shows only %s books", (filter, expected) => {
    expect(visibleBooks(books, filter)).toEqual([expected]);
  });
});

describe("visibleBooks with search text", () => {
  const emma = book();
  const dune = book({ id: 2, title: "Dune", author: "Frank Herbert", pagesRead: 10 });
  const omens = book({ id: 3, title: "Good Omens", author: "Terry Pratchett, Neil Gaiman" });
  const anonymous = book({ id: 4, title: "Beowulf", author: "" });
  const books = [emma, dune, omens, anonymous];

  it.each([
    ["part of a title", "mm", [emma]],
    ["part of an author", "herb", [dune]],
    ["different capitals", "dUNE", [dune]],
    ["spaces at either end", "  austen  ", [emma]],
    ["any of several authors", "gaiman", [omens]],
    ["the title of a book with no author", "beo", [anonymous]],
    ["nothing but spaces", "   ", books],
    ["text no book has", "tolstoy", []],
  ])("matches %s", (_, search, expected) => {
    expect(visibleBooks(books, "all", search)).toEqual(expected);
  });

  it("shows only books that match the status too", () => {
    expect(visibleBooks(books, "reading", "e")).toEqual([dune]);
    expect(visibleBooks(books, "reading", "austen")).toEqual([]);
  });
});

describe("summarize", () => {
  it("counts books, finished books and pages", () => {
    const books = [
      book({ pages: 1200, pagesRead: 1200, finishedOn: today }),
      book({ id: 2, pagesRead: 34 }),
    ];
    expect(summarize(books)).toBe("2 books, 1 finished, 1,234 pages read");
  });

  it("uses the singular for one", () => {
    expect(summarize([book({ pagesRead: 1 })])).toBe("1 book, 0 finished, 1 page read");
  });
});
