import { useState, type SubmitEvent } from "react";
import type { NewBook } from "./books.ts";

const empty = { title: "", author: "", pages: "", tags: "" };

export function AddBookForm({ onAdd }: { onAdd: (book: NewBook) => void }) {
  const [fields, setFields] = useState(empty);
  const title = fields.title.trim();
  const author = fields.author.trim();

  function submit(event: SubmitEvent) {
    event.preventDefault();
    if (title === "" || author === "") return;
    onAdd({ title, author, pages: Number(fields.pages), tags: fields.tags.split(",") });
    setFields(empty);
  }

  return (
    <form className="add-book" aria-label="Add a book" onSubmit={submit}>
      <label>
        Title
        <input
          required
          value={fields.title}
          onChange={(event) => {
            setFields({ ...fields, title: event.target.value });
          }}
        />
      </label>
      <label>
        Author
        <input
          required
          value={fields.author}
          onChange={(event) => {
            setFields({ ...fields, author: event.target.value });
          }}
        />
      </label>
      <label>
        Pages
        <input
          required
          type="number"
          min={1}
          max={99999}
          value={fields.pages}
          onChange={(event) => {
            setFields({ ...fields, pages: event.target.value });
          }}
        />
      </label>
      <label className="tags-field">
        Tags (optional, separated by commas)
        <input
          value={fields.tags}
          onChange={(event) => {
            setFields({ ...fields, tags: event.target.value });
          }}
        />
      </label>
      <button type="submit">Add book</button>
    </form>
  );
}
