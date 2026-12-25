# Architecture note

## Goal

Ship a coherent document workflow in a few hours: create, edit, import, share, persist. Depth went into the editing loop and access checks rather than Google Docs parity.

## Stack

- **Next.js App Router** serves the UI and Node.js route handlers from one deployable app.
- **MongoDB** stores users, documents, and shares.
- **TipTap** provides the rich-text editor. Documents are saved as TipTap JSON so headings, lists, and marks survive reload.
- **Cookie sessions** keep auth simple for a seeded demo. Passwords are hashed with bcrypt.

A separate Express service would have added a second deploy target without improving the product slice.

## Data model

- `User`: name, email, password hash
- `Document`: title, TipTap JSON content, owner, optional imported filename
- `Share`: document + recipient, role `editor`

Access rule: the owner or a shared user can read and edit. Only the owner can share, revoke, or delete.

## Product decisions

- Seeded accounts make sharing reviewable without OAuth or paid identity providers.
- File upload creates a **new editable document**. That is more useful in this timebox than attaching opaque files.
- Autosave is debounced. Reviewers can refresh without hunting for a Save button.
- Dashboard lists are split into **Owned by me** and **Shared with me** so sharing is visible, not just stored.

## Tradeoffs

- No realtime collaboration. Two people can take turns editing, but there is no live cursor or conflict merge.
- Shared users currently have edit access only.
- Local development can fall back to `mongodb-memory-server` when `MONGODB_URI` is missing. Production requires Atlas.

## Testing

`npm test` covers:

- saving and reopening formatted document JSON
- denying access until a share exists
- markdown import and unsupported file rejection
