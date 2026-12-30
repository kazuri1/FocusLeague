# FocusLeague

A pomodoro timer with projects, tasks and focus analytics. It works without an account, saving to
the browser. Signed in with Google, everything syncs between devices.

Live at [focusleague.vercel.app](https://focusleague.vercel.app).

## What it does

- **Focus:** a timer for pomodoros, short breaks and long breaks. Finished pomodoros count towards
  the task you picked. A running timer survives a reload and follows you to your other devices.
- **Projects:** tasks on a board you can drag between columns, or in a table with filters. The tab,
  layout and filters are kept in the address, so a reload or a shared link opens the same view.
- **Analytics:** focus time, streak, completed tasks and how your week splits over projects.
- **Reminders:** the bell lists tasks that are due. Signed-in users can also get a daily email about
  due tasks and a status email on Mondays, both off by default.

## Run it

You need Node 22.12 or newer and [pnpm](https://pnpm.io/installation).

```sh
pnpm install
pnpm dev
```

This opens the app in guest mode on http://localhost:5173. For accounts and syncing, copy
`.env.example` to `.env.local`, fill in the two Supabase values, and restart. `pnpm dev` serves the
API on the same port, under `/api`.

| Command                     | What it does                                        |
| --------------------------- | --------------------------------------------------- |
| `pnpm dev`                  | App and API with hot reload                         |
| `pnpm build`                | Type check, then the production build in `dist/`    |
| `pnpm lint` / `pnpm format` | Check, or fix, formatting and lint rules with Biome |
| `pnpm test`                 | Unit and API tests                                  |

## Set up Supabase

1. Run [`supabase/schema.sql`](supabase/schema.sql) in the SQL editor of a new project. It creates the
   tables, the policies that keep each user to their own rows, and live updates. For a database that
   already exists, compare the columns first: the script does not change tables that are there.
2. Turn on Google under **Authentication > Providers**, and add the app's address under
   **Authentication > URL Configuration**.

## Deploy to Vercel

Import the repository with the **Root Directory** set to the repository root. `vercel.json` has the
rest: the build, the API function, the fallback to `index.html` for client-side routes, and the daily
email job.

| Variable                                                        | Needed for                                                                 |
| --------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`                   | Accounts and syncing                                                       |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | Any email                                                                  |
| `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`                      | The scheduled emails                                                       |
| `VITE_SITE_URL`                                                 | Optional. Address for meta tags and emails when it isn't the Vercel domain |

Without the email variables the app works as usual, and asking for an email says that it is not set up.
The daily job runs at 03:30 UTC (9 AM in India).

## How it is put together

```
api/            Vercel entry point, hands every /api request to backend/
backend/        Express app: routes, input checks, emails
src/
  components/   React components, by feature. ui/ has the shared ones
  hooks/        State and data loading (React Query, useOptimistic)
  services/     Where data lives: the API for users, localStorage for guests
  helpers/      Plain functions without React: dates, tasks, timer, analytics
  libs/         Configured clients for Supabase and React Query
  utils/        Small browser wrappers: storage, sound, toasts
  types/        Shared types
supabase/       Database schema
tests/          Unit and API tests
```

- Components use hooks, hooks use a `DataStore` from `services/`. `useDataStore` picks the API for a
  signed-in user and the guest store otherwise, so components don't know the difference.
- The API passes the user's own Supabase token along with every query. Row level security in the
  database decides what they can read and change. The browser talks to Supabase itself only for signing
  in and live updates.
- The five most recently completed tasks are kept. Completing another one deletes the oldest.
