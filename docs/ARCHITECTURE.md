# Project Architecture

This repository is organized as a lightweight monorepo.

```txt
apps/
  web/      Next.js app for public portal, auth pages, and dashboard UI.
  api/      Reserved custom backend app for webhooks, cron, queues, email, PDF export, and automation.
packages/
  auth/     Shared role and permission helpers.
  config/   Shared project configuration constants.
  types/    Shared domain type names and future TypeScript types.
  ui/       Shared UI primitives and helpers.
  utils/    Shared utility functions.
supabase/
  migrations/ Database schema and schema history.
  policies/   RLS policy documentation and extracted policies.
  functions/  Supabase Edge Functions.
  seed/       Seed datasets.
docs/       Internal documentation for humans and AI agents.
scripts/    Automation scripts.
```

## Apps

`apps/web` is the main product surface. It owns:

- public mosque portal
- login page
- dashboard shell
- portal management UI
- user management UI
- Next.js route handlers used by the web app

`apps/api` is intentionally minimal for now. Use it later when a feature should
run outside the web app lifecycle, such as scheduled jobs, workers, PDF export,
email delivery, or webhook processing.

## Shared Packages

Code that can be reused by both apps belongs in `packages`.

- Put role and permission rules in `packages/auth`.
- Put reusable UI primitives in `packages/ui`.
- Put shared constants in `packages/config`.
- Put domain type definitions in `packages/types`.
- Put framework-agnostic helpers in `packages/utils`.

## Environment

Environment files remain at the repository root. The web app scripts load
`../../.env.local` so Supabase credentials stay centralized.
