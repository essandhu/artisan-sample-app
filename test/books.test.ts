import { describe, expect, it } from "vitest";
import {
  addBook,
  allTags,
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
    tags: [],
    ...changes,
  };
}

describe("addBook", () => {
  it("adds an unread book with an id no other book has", () => {
    const books = addBook([book({ id: 7 })], {
      title: "Dune",
      author: "Frank Herbert",
      pages: 612,
      tags: [],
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
        tags: [],
      },
    ]);
  });

  it("drops extra spaces, empty tags and repeats that differ only in capitals", () => {
    const [added] = addBook([], {
      title: "Dune",
      author: "Frank Herbert",
      pages: 612,
      tags: ["  Book   club ", "", "   ", "history", "book club", "History"],
    });
    expect(added?.tags).toEqual(["Book club", "history"]);
  });
});

describe("allTags", () => {
  it("lists each tag once, in alphabetical order", () => {
    const books = [book({ tags: ["history", "Book club"] }), book({ id: 2, tags: ["History"] })];
    expect(allTags(books)).toEqual(["Book club", "history"]);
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

describe("visibleBooks with a tag", () => {
  const unread = book({ tags: ["History"] });
  const started = book({ id: 2, pagesRead: 10, tags: ["history"] });
  const untagged = book({ id: 3, pagesRead: 10 });
  const books = [unread, started, untagged];

  it("shows the books with the tag, however it is capitalized", () => {
    expect(visibleBooks(books, "all", "history")).toEqual([unread, started]);
  });

  it("applies the status filter too", () => {
    expect(visibleBooks(books, "reading", "History")).toEqual([started]);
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
