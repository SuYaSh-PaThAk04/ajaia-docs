# Ajaia Docs

A lightweight collaborative document editor inspired by Google Docs. Users can create and format documents, import `.txt` / `.md` / `.docx` files, and share drafts with seeded teammates.

## Demo accounts

Password for every account: `demo123`

| Name | Email |
| --- | --- |
| Alice Chen | `alice@ajaia.demo` |
| Bob Patel | `bob@ajaia.demo` |
| Carol Nguyen | `carol@ajaia.demo` |

Suggested review flow:

1. Sign in as Alice.
2. Create a document, apply bold / headings / lists, and rename it.
3. Upload `public/samples/team-brief.md` or `public/samples/meeting-notes.txt`.
4. Share the document with `bob@ajaia.demo`.
5. Sign out, sign in as Bob, and open it from **Shared with me**.
6. Sign in as Carol and confirm she cannot open Alice's unshared documents.

## Supported uploads

The product accepts:

- `.txt`
- `.md`
- `.docx`

Maximum file size is 2 MB. Other types, including PDF, are rejected in the UI and API.

## Local setup

Requirements: Node.js 20.9+ and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

If `MONGODB_URI` is not set, local development starts a persistent MongoDB instance via `mongodb-memory-server` and stores data in the OS temp directory. Refreshing the browser keeps documents, formatting, and shares.

To use MongoDB Atlas locally, copy `.env.example` to `.env.local` and set:

```bash
MONGODB_URI=mongodb+srv://...
SESSION_SECRET=replace-with-a-long-random-string
```

On Windows PowerShell, the same commands work. Use `copy .env.example .env.local` if you want Atlas locally.

## Scripts

```bash
npm run dev
npm test
npm run build
npm start
```

## Docker

Build the image:

```bash
docker build -t ajaia-docs .
```

Run it with a MongoDB connection string. Production mode requires `MONGODB_URI`.

```bash
docker run --rm -p 3000:3000 \
  -e MONGODB_URI="mongodb+srv://..." \
  -e SESSION_SECRET="replace-with-a-long-random-string" \
  ajaia-docs
```

Open [http://localhost:3000](http://localhost:3000).

## Production deployment

This app is designed to deploy as a single Next.js project on Vercel, with MongoDB Atlas as the database.

Required environment variables:

- `MONGODB_URI`
- `SESSION_SECRET`

On first request, the app seeds the three demo users if they do not already exist.

Deploy steps:

1. Create a free MongoDB Atlas cluster and copy the connection string.
2. In Atlas Network Access, allow `0.0.0.0/0` so Vercel can connect.
3. Import this repo into Vercel.
4. Set `MONGODB_URI` and `SESSION_SECRET`.
5. Deploy and open the generated URL.

## What is working

- Seeded login
- Document create, rename, rich-text edit, autosave, and reopen
- File import for `.txt`, `.md`, and `.docx`
- Owner sharing by email
- Owned vs shared document lists
- Persistence across refresh
- Access checks for unshared users

## Intentionally deprioritized

- Real-time multiplayer cursors
- Comments and suggestion mode
- Version history
- PDF export
- Enterprise roles beyond owner / editor

## Next 2-4 hours

- Presence indicators for who else has a document open
- Markdown export
- Stronger share roles (`viewer` vs `editor`)
