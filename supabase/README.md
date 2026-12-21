# daali database (Supabase Postgres)

`migrations/20261221090000_initial_schema.sql` creates the 34 tables from the schema
diagrams: users and auth, billing (catalog, plans, subscriptions, transactions),
search activity, messaging, horoscopes, the A–Z directory tables, locations and admin.

It was tested against a clean PostgreSQL 16 database. It runs in one transaction, so if
anything fails nothing is left half-created.

## Apply it

Pick one:

- **SQL editor**: open your Supabase project, go to SQL Editor, paste the whole file and run it.
- **Supabase CLI** (from the repo root):
  ```bash
  supabase link --project-ref <your-project-ref>
  supabase db push
  ```

Never commit the database password or service-role key. Put them in environment variables
(`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`) on the server only.

## Notes

- Row level security is enabled on every table with no policies, so the public `anon` key
  can't read or write anything. Server code should use the service-role key. Add policies
  table by table when the browser needs direct access.
- `updated_at` columns are maintained by a trigger.
- `payment_methods` stores only the provider's card token, brand and last 4 digits.
- Partial unique index on `users.email` ignores soft-deleted users (`deleted_at` set).

## Connecting the site to the database

The site talks to Postgres directly from server code (`src/server/db.ts`), using
one environment variable:

1. In the Supabase dashboard, click **Connect** at the top of the project, open the
   connection string for the **Session pooler**, and copy it.
2. In the project folder, copy `.env.example` to `.env.local` and paste the string
   after `DATABASE_URL=`, replacing `[YOUR-PASSWORD]` with your database password.
   `.env.local` is git-ignored: never commit it or paste it anywhere else.
3. `npm install`, then `npm run dev`, and open http://localhost:3000.

Without `DATABASE_URL` the site still runs, using a demo session kept in the browser.

### What gets written

| Action | Tables |
| --- | --- |
| Sign up (`/signup` → code → `/signup/details`) | `users`, `email_preferences`, `auth_credentials`, `user_sessions`, `user_tracking` |
| Log in / log out | `auth_credentials` (created / deleted), `user_sessions` |
| Name search | `searches`, `search_results` |
| Open a contact file | `profile_views` |
| Checkout, Unlimited | `subscriptions`, `transactions`, `subscription_records` |
| Checkout, single file | `transactions`, `report_pulls` |
| Cancel membership | `subscriptions` (status `cancelled`) |

No payment provider is connected: checkout writes the rows a successful payment
would create, but no money moves and card details are never sent to the server.
The email/phone code step still accepts the demo code `1234` until an email/SMS
sender is connected, and password reset is not wired up yet.
