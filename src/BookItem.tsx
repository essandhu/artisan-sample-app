import { useState, type SubmitEvent } from "react";
import { statusOf, type Book } from "./books.ts";
import { formatDay } from "./dates.ts";

interface Props {
  book: Book;
  onPagesRead: (pagesRead: number) => void;
  onRemove: () => void;
}

export function BookItem({ book, onPagesRead, onRemove }: Props) {
  // What the reader has typed but not saved, or null.
  const [draft, setDraft] = useState<string | null>(null);
  const pagesRead = draft ?? String(book.pagesRead);

  function submit(event: SubmitEvent) {
    event.preventDefault();
    onPagesRead(Number(pagesRead));
    setDraft(null);
  }

  return (
    <li className="book" aria-label={book.title}>
      <div>
        <h2>{book.title}</h2>
        <p>{book.author}</p>
      </div>
      <p className="book-status">{describe(book)}</p>
      {book.tags.length > 0 && (
        <ul className="tags" aria-label={`Tags of ${book.title}`}>
          {book.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      )}
      <progress aria-label={`Progress in ${book.title}`} value={book.pagesRead} max={book.pages} />
      <form onSubmit={submit}>
        <label>
          Pages read
          <input
            required
            type="number"
            min={0}
            max={book.pages}
            value={pagesRead}
            onChange={(event) => {
              setDraft(event.target.value);
            }}
          />
        </label>
        <span>of {book.pages}</span>
        <button type="submit">Update</button>
        <button type="button" aria-label={`Remove ${book.title}`} onClick={onRemove}>
          Remove
        </button>
      </form>
    </li>
  );
}

function describe(book: Book): string {
  if (book.finishedOn !== null) return `Finished ${formatDay(book.finishedOn)}`;
  return statusOf(book) === "reading" ? "Reading" : "To read";
}
