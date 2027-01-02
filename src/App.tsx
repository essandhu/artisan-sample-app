import { useEffect, useState } from "react";
import { AddBookForm } from "./AddBookForm.tsx";
import { BookItem } from "./BookItem.tsx";
import {
  addBook,
  allTags,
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
import { TagFilter } from "./TagFilter.tsx";

export function App() {
  const [books, setBooks] = useState(loadBooks);
  const [filter, setFilter] = useState<Filter>("all");
  const [tag, setTag] = useState<string | null>(null);
  const [saved, setSaved] = useState(true);
  const tags = allTags(books);
  // The spelling shown for a tag changes if the book it came from is removed.
  const chosenTag = tags.find((name) => name.toLowerCase() === tag?.toLowerCase()) ?? null;
  // Forget a tag no book has any more, so that it does not come back chosen later.
  if (tag !== null && chosenTag === null) setTag(null);
  const visible = visibleBooks(books, filter, chosenTag);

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
      <FilterBar filter={filter} onChange={setFilter} />
      {tags.length > 0 && <TagFilter tags={tags} tag={chosenTag} onChange={setTag} />}
      {visible.length === 0 ? (
        <p className="empty">{books.length === 0 ? "Add your first book." : "No books here."}</p>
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
