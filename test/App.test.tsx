import { act, cleanup, render, screen, within } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { App } from "../src/App.tsx";
import type { Book } from "../src/books.ts";
import { loadBooks, saveBooks } from "../src/storage.ts";

let user: UserEvent;

beforeEach(() => {
  user = userEvent.setup();
  render(<App />);
});

afterEach(() => {
  vi.restoreAllMocks();
});

async function add(title: string, author: string, pages: string, tags = "") {
  const form = within(screen.getByRole("form", { name: "Add a book" }));
  await user.type(form.getByLabelText("Title"), title);
  await user.type(form.getByLabelText("Author"), author);
  await user.type(form.getByLabelText("Pages"), pages);
  if (tags !== "") await user.type(form.getByLabelText(/^Tags \(/), tags);
  await user.click(form.getByRole("button", { name: "Add book" }));
}

async function setPagesRead(title: string, pagesRead: string) {
  const book = within(screen.getByRole("listitem", { name: title }));
  await user.clear(book.getByLabelText("Pages read"));
  await user.type(book.getByLabelText("Pages read"), pagesRead);
  await user.click(book.getByRole("button", { name: "Update" }));
}

function shownBooks() {
  return screen.queryAllByRole("heading", { level: 2 }).map((heading) => heading.textContent);
}

function summary() {
  return screen.getByRole("status").textContent;
}

it("invites the reader to add a first book", () => {
  expect(screen.getByText("Add your first book.")).toBeDefined();
});

it("adds a book and clears the form", async () => {
  await add("  Emma ", "Jane Austen", "474");
  expect(shownBooks()).toEqual(["Emma"]);
  expect(summary()).toBe("1 book, 0 finished, 0 pages read");
  expect(screen.getByLabelText<HTMLInputElement>("Title").value).toBe("");
});

it.each([
  ["a blank title", "   ", "474"],
  ["no pages", "Emma", "0"],
  ["part of a page", "Emma", "1.5"],
])("refuses a book with %s", async (_, title, pages) => {
  await add(title, "Jane Austen", pages);
  expect(shownBooks()).toEqual([]);
});

it("tracks a book from unread to finished", async () => {
  await add("Emma", "Jane Austen", "474");
  const book = within(screen.getByRole("listitem", { name: "Emma" }));
  expect(book.getByText("To read")).toBeDefined();

  await setPagesRead("Emma", "100");
  expect(book.getByText("Reading")).toBeDefined();
  expect(book.getByRole<HTMLProgressElement>("progressbar").value).toBe(100);

  await setPagesRead("Emma", "474");
  expect(book.getByText(/^Finished /)).toBeDefined();
  expect(summary()).toBe("1 book, 1 finished, 474 pages read");
});

it("refuses more pages than the book has", async () => {
  await add("Emma", "Jane Austen", "474");
  await setPagesRead("Emma", "475");
  expect(summary()).toBe("1 book, 0 finished, 0 pages read");
});

it("filters by status", async () => {
  await add("Emma", "Jane Austen", "474");
  await add("Dune", "Frank Herbert", "612");
  await setPagesRead("Dune", "20");

  await user.click(screen.getByRole("button", { name: "Reading" }));
  expect(shownBooks()).toEqual(["Dune"]);
  expect(screen.getByRole("button", { name: "Reading", pressed: true })).toBeDefined();

  await user.click(screen.getByRole("button", { name: "Finished" }));
  expect(screen.getByText("No books here.")).toBeDefined();
});

function tagsOf(title: string) {
  const list = screen.getByRole("list", { name: `Tags of ${title}` });
  return within(list)
    .getAllByRole("listitem")
    .map((item) => item.textContent);
}

function tagFilter() {
  return within(screen.getByRole("group", { name: "Tag" }));
}

it("shows the tags a book was added with and clears the field", async () => {
  await add("Emma", "Jane Austen", "474", " classic, , book  club,Classic ");
  expect(tagsOf("Emma")).toEqual(["classic", "book club"]);
  expect(screen.getByLabelText<HTMLInputElement>(/^Tags \(/).value).toBe("");
});

it("offers no tag filter until a book has a tag", async () => {
  await add("Emma", "Jane Austen", "474");
  expect(screen.queryByRole("group", { name: "Tag" })).toBeNull();
  expect(screen.queryByRole("list", { name: "Tags of Emma" })).toBeNull();
});

it("filters by tag together with status, using the keyboard", async () => {
  await add("Emma", "Jane Austen", "474", "classic");
  await add("Dune", "Frank Herbert", "612", "Classic, space");
  await add("Ulysses", "James Joyce", "730");
  await setPagesRead("Dune", "20");

  tagFilter().getByRole("button", { name: "classic" }).focus();
  await user.keyboard("{Enter}");
  expect(shownBooks()).toEqual(["Emma", "Dune"]);
  expect(tagFilter().getByRole("button", { name: "classic", pressed: true })).toBeDefined();

  await user.click(screen.getByRole("button", { name: "Reading" }));
  expect(shownBooks()).toEqual(["Dune"]);

  await user.click(screen.getByRole("button", { name: "All" }));
  await user.click(tagFilter().getByRole("button", { name: "All tags" }));
  expect(shownBooks()).toEqual(["Emma", "Dune", "Ulysses"]);
});

it("stops filtering by a tag when its last book is removed", async () => {
  await add("Emma", "Jane Austen", "474", "classic");
  await add("Ulysses", "James Joyce", "730");
  await user.click(tagFilter().getByRole("button", { name: "classic" }));
  await user.click(screen.getByRole("button", { name: "Remove Emma" }));
  expect(shownBooks()).toEqual(["Ulysses"]);

  await add("Dune", "Frank Herbert", "612", "classic");
  expect(shownBooks()).toEqual(["Ulysses", "Dune"]);
});

it("removes a book", async () => {
  await add("Emma", "Jane Austen", "474");
  await add("Dune", "Frank Herbert", "612");
  await user.click(screen.getByRole("button", { name: "Remove Emma" }));
  expect(shownBooks()).toEqual(["Dune"]);
});

it("keeps the list after a reload", async () => {
  await add("Emma", "Jane Austen", "474");
  await setPagesRead("Emma", "100");
  cleanup();
  render(<App />);
  expect(shownBooks()).toEqual(["Emma"]);
  expect(summary()).toBe("1 book, 0 finished, 100 pages read");
});

/** What the browser does here when another tab saves a list. */
function saveInAnotherTab(books: Book[]) {
  saveBooks(books);
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key: "reading-list" }));
  });
}

const dune: Book = {
  id: 1,
  title: "Dune",
  author: "Frank Herbert",
  pages: 612,
  pagesRead: 0,
  finishedOn: null,
  tags: [],
};

it("keeps books added in another tab", async () => {
  saveInAnotherTab([dune]);
  expect(shownBooks()).toEqual(["Dune"]);

  await add("Emma", "Jane Austen", "474");
  expect(loadBooks().map((book) => book.title)).toEqual(["Dune", "Emma"]);
});

it("shows pages read in another tab, ready to update", () => {
  saveInAnotherTab([dune]);
  saveInAnotherTab([{ ...dune, pagesRead: 20 }]);
  expect(screen.getByLabelText<HTMLInputElement>("Pages read").value).toBe("20");
});

it("says when a change was not saved", async () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("full", "QuotaExceededError");
  });
  await add("Emma", "Jane Austen", "474");
  expect(screen.getByRole("alert").textContent).toBe("Your browser did not save the last change.");
});
