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
