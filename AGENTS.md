<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project conventions

Read [`docs/conventions.md`](docs/conventions.md) before writing or changing code in this repo. It covers the folder layout (`features/<feature>/{actions,api,components,schemas}`), naming, UI rules (never hand-edit `src/components/ui/`), forms (react-hook-form + zod, `useTransition`, field vs form errors), the Client → Server Action → api layer → `lib/api.ts` flow and its error handling (`ApiError`, actions never throw), env vars, and git rules.

When a change introduces or alters a convention, update `docs/conventions.md` in the same change.
