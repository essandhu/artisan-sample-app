import { useEffect, useState } from "react";
import { AddBookForm } from "./AddBookForm.tsx";
import { BookItem } from "./BookItem.tsx";
import {
  addBook,
  removeBook,
  setPagesRead,
  summarize,
  visibleBooks,
  type Book,
  type Filter,
} from "./books.ts";
import { toDay } from "./dates.ts";
import { FilterBar } from "./FilterBar.tsx";
import { loadBooks, onSavedElsewhere, saveBooks } from "./storage.ts";

export function App() {
  const [books, setBooks] = useState(loadBooks);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [saved, setSaved] = useState(true);
  const visible = visibleBooks(books, filter, search);

  // Every save writes the whole list, so an old copy here would erase another tab's changes.
  useEffect(
    () =>
      onSavedElsewhere(() => {
        setBooks(loadBooks());
      }),
    [],
  );

  function update(next: Book[]) {
    setBooks(next);
    setSaved(saveBooks(next));
  }

  return (
    <main>
      <header>
        <h1>Reading list</h1>
        <p role="status">{summarize(books)}</p>
      </header>
      {!saved && <p role="alert">Your browser did not save the last change.</p>}
      <AddBookForm
        onAdd={(book) => {
          update(addBook(books, book));
        }}
      />
      <label className="search">
        Search by title or author
        <input
          type="search"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
          }}
        />
      </label>
      <FilterBar filter={filter} onChange={setFilter} />
      {visible.length === 0 ? (
        <p className="empty">{emptyMessage(books, search)}</p>
      ) : (
        <ul className="books">
          {visible.map((book) => (
            <BookItem
              key={book.id}
              book={book}
              onPagesRead={(pagesRead) => {
                update(setPagesRead(books, book.id, pagesRead, toDay(new Date())));
              }}
              onRemove={() => {
                update(removeBook(books, book.id));
              }}
            />
          ))}
        </ul>
      )}
    </main>
  );
}

function emptyMessage(books: Book[], search: string): string {
  if (books.length === 0) return "Add your first book.";
  return search.trim() === "" ? "No books here." : "No books match your search.";
}
