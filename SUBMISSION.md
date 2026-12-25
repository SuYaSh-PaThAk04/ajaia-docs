# Submission contents

This repository / Drive folder includes:

- Source code for Ajaia Docs
- `README.md` with local setup, demo accounts, and supported file types
- `ARCHITECTURE.md` with prioritization and tradeoffs
- `AI_WORKFLOW.md` with AI usage notes
- `SUBMISSION.md` (this file)
- `VIDEO_URL.txt` with the walkthrough video link
- `.env.example` for local and production configuration

## Live product

Live URL: not deployed yet. `vercel deploy --temporary` was attempted and rejected because this machine is not logged into Vercel. Atlas is also not logged in, and production requires `MONGODB_URI`.

To publish a reviewer URL:

1. Create a free MongoDB Atlas cluster and copy the connection string.
2. Allow Atlas network access from `0.0.0.0/0`.
3. Import the project into Vercel, or run `npx vercel`.
4. Set `MONGODB_URI` and `SESSION_SECRET`.
5. Paste the resulting URL here and in the Drive submission.

Local review is fully working with `npm install` and `npm run dev`.

## Demo credentials

- `alice@ajaia.demo` / `demo123`
- `bob@ajaia.demo` / `demo123`
- `carol@ajaia.demo` / `demo123`

## What is working

- Seeded login
- Create, rename, format, autosave, and reopen documents
- Import `.txt`, `.md`, and `.docx`
- Share by email
- Owned vs shared lists
- Persistence after refresh
- Access denial for users without a share

## Incomplete items

- Live deployment URL, blocked on Vercel + Atlas credentials
- Walkthrough video still needs to be recorded and pasted into `VIDEO_URL.txt`
- Google Drive folder link is created at submit time

## Next 2-4 hours

- Presence indicators
- Markdown export
- Viewer vs editor share roles
