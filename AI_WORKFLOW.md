# AI workflow note

## Tools used

- Cursor with Grok 4.7 for planning, scaffolding, and implementation support
- Browser verification against the local Next.js app

## Where AI sped up the work

AI was useful for turning the assignment prompt into a scoped product slice, generating the first pass of route handlers and TipTap wiring, and drafting the README / architecture notes. That saved time on boilerplate so more of the timebox could go to the demo path: login, edit, import, share, reopen.

## What was changed or rejected

- Rejected a separate Express server. Next.js route handlers already run on Node.js and keep deployment to one URL.
- Rejected realtime collaboration libraries. They would have consumed the timebox before sharing and persistence were solid.
- Changed TipTap setup after noticing StarterKit already includes underline, which caused a duplicate-extension warning.
- Changed Mongoose updates from the deprecated `new: true` option to `returnDocument: "after"`.
- Moved the local Mongo fallback data out of the project directory after the production build tried to read a locked WiredTiger file.
- Did not publish a live URL. Vercel and Atlas are not logged in on this machine, and a production deploy without `MONGODB_URI` would not persist documents.
- Tightened generated route typing so `tsc` did not depend on Next.js generated `RouteContext` helpers.

## How correctness was checked

- Ran `npm test` for persistence, sharing denial, and file import.
- Ran `npx tsc --noEmit` and `npm run build`.
- Walked the reviewer flow in the browser: Alice creates and formats a doc, shares it with Bob, Bob opens it from Shared with me, Carol is denied, markdown import succeeds, PDF import is rejected.
- Confirmed formatting survived a full page refresh.
