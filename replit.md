# ICI Gestion Privée

A private wealth management portal (French banking app) built with React + Vite + TypeScript + Tailwind CSS + shadcn/ui. It uses Supabase as the backend (auth, database, edge functions).

## Architecture

- **Frontend**: React 18 + Vite + TypeScript
- **Styling**: Tailwind CSS + shadcn/ui components
- **Routing**: React Router v6
- **Data fetching**: TanStack Query
- **Backend**: Supabase (hosted, external)
  - Auth: Supabase Auth (email/password, plus a custom PIN-based login)
  - Database: Supabase Postgres (`transactions` and `profiles` tables)
  - Edge Function: `send-transfer-email` — sends email confirmations via Resend API

## Key Pages

- `/` — PIN-based login (identifier: `8451617771`, PIN: `2024`)
- `/auth` — Email/password login (Supabase Auth)
- `/signup` — Registration (Supabase Auth)
- `/forgot-password` — Password reset via email
- `/dashboard` — Portfolio overview with charts and transaction history
- `/transfers` — Send bank transfers (inserts into Supabase DB, sends email)
- `/documents` — Document upload UI (local state only)

## Environment Variables

Set in Replit shared env vars:
- `VITE_SUPABASE_URL` — Supabase project URL
- `VITE_SUPABASE_PUBLISHABLE_KEY` — Supabase anon/public key

## Running

```
npm run dev
```

Runs on port 5000.

## Notes

- The Supabase Edge Function `send-transfer-email` is deployed on Supabase and requires a `RESEND_API_KEY` secret set in Supabase dashboard.
- The `transactions` table uses RLS with both anonymous and authenticated policies.
