<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## SetAndMark project rules

- Never add comments to code: no `//`, `/* */` or JSX comments, and no commented-out code.
- Pages that read the session stream behind a Suspense boundary (`(app)/loading.tsx` covers the app). Call `requireTeacher()` first in app pages.
- Database access goes through Drizzle in `src/lib/db`. Change the schema, then run `npm run db:generate`.
- Keep marketing pages static: no session reads or request APIs in `src/app/(marketing)`.
- UI copy is UK English, plain and short, written for teachers.
