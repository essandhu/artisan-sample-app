import { afterEach, describe, expect, it, vi } from "vitest";
import type { Book } from "../src/books.ts";
import { loadBooks, saveBooks } from "../src/storage.ts";

const emma: Book = {
  id: 1,
  title: "Emma",
  author: "Jane Austen",
  pages: 474,
  pagesRead: 474,
  finishedOn: "2026-03-14",
  tags: ["classic"],
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("loadBooks", () => {
  it("returns what was saved", () => {
    expect(saveBooks([emma])).toBe(true);
    expect(loadBooks()).toEqual([emma]);
  });

  it("loads a book saved before there were tags, with none", () => {
    const old = { ...emma, tags: undefined };
    localStorage.setItem("reading-list", JSON.stringify([old]));
    expect(loadBooks()).toEqual([{ ...emma, tags: [] }]);
  });

  it("starts empty", () => {
    expect(loadBooks()).toEqual([]);
  });

  it.each(["not json", "null", '{"id":1}'])("ignores saved data that is not a list: %s", (data) => {
    localStorage.setItem("reading-list", data);
    expect(loadBooks()).toEqual([]);
  });

  it.each([
    null,
    { ...emma, id: "1" },
    { ...emma, title: undefined },
    { ...emma, author: 5 },
    { ...emma, pages: 0 },
    { ...emma, pagesRead: -1 },
    { ...emma, pagesRead: 475 },
    { ...emma, finishedOn: "yesterday" },
    { ...emma, finishedOn: "2026-13-01" },
    { ...emma, tags: "classic" },
    { ...emma, tags: [5] },
  ])("leaves out an invalid book and keeps the rest: %j", (invalid) => {
    localStorage.setItem("reading-list", JSON.stringify([invalid, emma]));
    expect(loadBooks()).toEqual([emma]);
  });
});

describe("saveBooks", () => {
  it("reports when the browser refuses", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    expect(saveBooks([emma])).toBe(false);
  });
});
