# Artisan sample app

A small reading list. Add books, record how many pages you have read, and filter by status. The list is kept in your browser.

[Artisan](https://github.com/essandhu/artisan) turns GitHub issues into pull requests, and this is the app it works on first. The features waiting to be built are in the [issues](https://github.com/essandhu/artisan-sample-app/issues).

## Commands

Needs pnpm and Node 22.22.2 or later (24.15 or later on version 24).

| Command | What it does |
| --- | --- |
| `pnpm install` | Install dependencies |
| `pnpm dev` | Start the app at http://localhost:5173 |
| `pnpm check` | Every check: formatting, lint, types, tests and build. CI runs the same command |
| `pnpm test` | All tests. Add a path to run one file: `pnpm test test/books.test.ts` |
| `pnpm format` | Fix formatting |

## Layout

- `src/books.ts`: what a book is, and every rule for changing, filtering and counting books. No React.
- `src/storage.ts`: loads and saves the list in the browser.
- `src/App.tsx`: holds the state. The other components show it.
- `test/`: rules are tested directly, and the app is tested through what a reader sees.
