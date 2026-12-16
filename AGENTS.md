<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Commit and push

After substantial Pets4Luv code changes, run the relevant checks, review the staged diff, then commit and push the task's changes to the configured GitHub remote without waiting for a separate request. Follow any branch or push instructions for the current task.

This repository is public. Stage only files that belong to the task. Keep secrets, local environment files, databases, backups, uploads, and private rescue or user data out of Git. Use a GitHub noreply address for public commit metadata.

## Releases

Follow [the release workflow](docs/release-workflow.md). Test locally, push routine changes to `staging`, and verify the protected Vercel Preview. Promote the reviewed deployment only when explicitly authorized. Keep automatic production domain assignment off. DNS changes require separate authorization.

## Catministrator help

When changing how editors or administrators use Catministrator, update the CMS guide under Help → Telegram bot (`src/components/admin/TelegramHelp.tsx`) in the same change. Keep its setup instructions, supported commands and examples, access management, and draft review steps accurate for the features editors can use.
