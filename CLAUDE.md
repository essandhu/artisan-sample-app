# Artisan sample app

A small React reading list. `README.md` has the commands and the layout.

- Put rules about books in `src/books.ts` as functions that return a new list. Keep them out of components.
- Every change comes with a test. A bug fix starts with a test that fails because of the bug.
- Books people have already saved must still load after a change to `Book`.
- Everything must work with a keyboard and have a label a screen reader can use.
- Run `pnpm check` before calling a change done.
- Do not add a dependency unless the issue asks for one.
