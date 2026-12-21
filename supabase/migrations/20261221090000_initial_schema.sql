-- daali initial schema
-- Transcribed from the ER diagrams shared on 2026-12-21.
-- Column types follow the diagram icons: 123 = bigint, A-Z = text, clock = timestamptz,
-- checkbox = boolean, {} = jsonb, network = inet, key card = uuid.
-- Where the diagram showed a date-only concept (birthdays, horoscope ranges) the column is `date`.
-- Every table has row level security turned on with no policies, so only the service role
-- (server-side code) can read or write until policies are added on purpose.

begin;

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;  -- gen_random_uuid()
create extension if not exists citext with schema extensions;    -- case-insensitive email columns
set local search_path = public, extensions;

-- Keeps updated_at current on every UPDATE.
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- =====================================================================
-- Users and authentication
-- =====================================================================

create table public.users (
  id                      bigint generated always as identity primary key,
  email                   citext not null,
  password_hash           text,
  status                  text not null default 'active',
  user_adl                text,
  billing_customer_id     text,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now(),
  deleted_at              timestamptz,
  first_name              text,
  last_name               text,
  gender                  text,
  date_of_birth           date,
  zipcode                 text,
  signup_ip_address       inet,
  user_adl_source         text,
  user_adl_linked_at      timestamptz,
  automatch_attempted_at  timestamptz
);
create unique index users_email_active_key on public.users (email) where deleted_at is null;
create index users_user_adl_idx on public.users (user_adl);
create index users_billing_customer_id_idx on public.users (billing_customer_id);

create table public.auth_credentials (
  id           uuid primary key default gen_random_uuid(),
  user_id      bigint not null references public.users (id) on delete cascade,
  cookie_hash  text not null,
  created_at   timestamptz not null default now(),
  expires_at   timestamptz
);
create unique index auth_credentials_cookie_hash_key on public.auth_credentials (cookie_hash);
create index auth_credentials_user_id_idx on public.auth_credentials (user_id);

create table public.user_sessions (
  session_id           uuid primary key default gen_random_uuid(),
  user_id              bigint references public.users (id) on delete cascade,
  credential_id        uuid references public.auth_credentials (id) on delete set null,
  tracking_visitor_id  uuid,
  ip_address           inet,
  started_at           timestamptz not null default now(),
  last_seen_at         timestamptz not null default now()
);
create index user_sessions_user_id_idx on public.user_sessions (user_id);
create index user_sessions_tracking_visitor_id_idx on public.user_sessions (tracking_visitor_id);

create table public.user_tracking (
  user_id              bigint not null references public.users (id) on delete cascade,
  tracking_visitor_id  uuid not null,
  created_at           timestamptz not null default now(),
  primary key (user_id, tracking_visitor_id)
);
create index user_tracking_visitor_idx on public.user_tracking (tracking_visitor_id);

create table public.email_preferences (
  user_id       bigint primary key references public.users (id) on delete cascade,
  opt_in        boolean not null default true,
  newsletter    boolean not null default true,
  search_scout  boolean not null default true,
  wsfy          boolean not null default true,   -- "who's searching for you" alerts
  promotions    boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table public.billing_addresses (
  user_id     bigint primary key references public.users (id) on delete cascade,
  first_name  text,
  last_name   text,
  address1    text,
  city        text,
  state       text,
  zipcode     text,
  country     text default 'US',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table public.payment_methods (
  id           bigint generated always as identity primary key,
  user_id      bigint not null references public.users (id) on delete cascade,
  ext_card_id  text not null,           -- token from the payment provider, never a card number
  brand        text,
  last4        text check (last4 ~ '^[0-9]{4}$'),
  exp_month    smallint check (exp_month between 1 and 12),
  exp_year     smallint,
  is_default   boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index payment_methods_user_id_idx on public.payment_methods (user_id);
create unique index payment_methods_one_default on public.payment_methods (user_id) where is_default;

-- =====================================================================
-- Catalog, plans and billing
-- =====================================================================

create table public.catalog (
  id    bigint generated always as identity primary key,
  name  text not null
);

create table public.plans (
  id                    bigint generated always as identity primary key,
  catalog_id            bigint not null references public.catalog (id),
  tier                  text not null,
  term                  text not null,
  is_trial              boolean not null default false,
  provider_offer_id     text,
  provider_item_id      text,
  upgrade_fee_offer_id  text
);
create index plans_catalog_id_idx on public.plans (catalog_id);

create table public.subscriptions (
  id                        bigint generated always as identity primary key,
  user_id                   bigint not null references public.users (id),
  provider_order_id         text,
  provider_subscription_id  text,
  plan_id                   bigint not null references public.plans (id),
  status                    text not null,
  next_billing_date         timestamptz,
  cancel_date               timestamptz,
  created_at                timestamptz not null default now(),
  updated_at                timestamptz not null default now()
);
create index subscriptions_user_id_idx on public.subscriptions (user_id);
create index subscriptions_plan_id_idx on public.subscriptions (plan_id);
create index subscriptions_provider_subscription_id_idx on public.subscriptions (provider_subscription_id);

create table public.transactions (
  id                               bigint generated always as identity primary key,
  user_id                          bigint not null references public.users (id),
  subscription_id                  bigint references public.subscriptions (id),
  provider_order_id                text,
  provider_transaction_id          text,
  parent_provider_transaction_id   text,
  type_id                          bigint,
  cycle                            integer,
  declined                         boolean not null default false,
  amount                           bigint,      -- minor units (cents)
  auth_code                        text,
  response_code                    bigint,
  decline_code                     text,
  gateway_response_id              text,
  gateway_response_description     text,
  avs_result                       text,
  cvv_result                       text,
  completed_at                     timestamptz,
  cancelled_at                     timestamptz,
  created_at                       timestamptz not null default now()
);
create index transactions_user_id_idx on public.transactions (user_id);
create index transactions_subscription_id_idx on public.transactions (subscription_id);
create index transactions_provider_transaction_id_idx on public.transactions (provider_transaction_id);

create table public.subscription_records (
  id                 bigint generated always as identity primary key,
  subscription_id    bigint not null references public.subscriptions (id),
  transaction_id     bigint references public.transactions (id),
  provider_order_id  text,
  tier               text,
  period_start       timestamptz,
  period_end         timestamptz,
  created_at         timestamptz not null default now()
);
create index subscription_records_subscription_id_idx on public.subscription_records (subscription_id);
create index subscription_records_transaction_id_idx on public.subscription_records (transaction_id);

create table public.vrio_webhooks (
  id             bigint generated always as identity primary key,
  event_id       text,
  type           text,
  event          text,
  event_date     timestamptz,
  event_subtype  text,
  data           jsonb,
  created_at     timestamptz not null default now(),
  processed_at   timestamptz,
  error          text
);
create unique index vrio_webhooks_event_id_key on public.vrio_webhooks (event_id) where event_id is not null;
create index vrio_webhooks_unprocessed_idx on public.vrio_webhooks (created_at) where processed_at is null;

-- =====================================================================
-- Search activity
-- =====================================================================

create table public.searches (
  id                   bigint generated always as identity primary key,
  search_session_id    uuid,
  searcher_user_id     bigint references public.users (id) on delete set null,
  searcher_ip          inet,
  searched_at          timestamptz not null default now(),
  search_query         text,
  filters              jsonb,
  tracking_visitor_id  uuid,
  location_name        text
);
create index searches_searcher_user_id_idx on public.searches (searcher_user_id, searched_at desc);
create index searches_searched_at_idx on public.searches (searched_at desc);

create table public.search_results (
  id                bigint generated always as identity,
  subject_adl       bigint not null,
  search_id         bigint not null references public.searches (id) on delete cascade,
  searched_at       timestamptz not null default now(),
  searcher_user_id  bigint references public.users (id) on delete set null,
  searcher_ip       inet,
  primary key (id, subject_adl)
);
create index search_results_subject_adl_idx on public.search_results (subject_adl, searched_at desc);
create index search_results_search_id_idx on public.search_results (search_id);

create table public.profile_views (
  id                   bigint generated always as identity,
  subject_adl          bigint not null,
  viewed_at            timestamptz not null default now(),
  viewer_user_id       bigint references public.users (id) on delete set null,
  ip_address           inet,
  tracking_visitor_id  uuid,
  referrer_source      text,
  referrer_raw         text,
  location_name        text,
  primary key (id, subject_adl)
);
create index profile_views_subject_adl_idx on public.profile_views (subject_adl, viewed_at desc);
create index profile_views_viewer_user_id_idx on public.profile_views (viewer_user_id);

create table public.report_pulls (
  id         bigint generated always as identity primary key,
  user_id    bigint not null references public.users (id),
  adl        text not null,
  pulled_at  timestamptz not null default now()
);
create index report_pulls_user_id_idx on public.report_pulls (user_id, pulled_at desc);
create index report_pulls_adl_idx on public.report_pulls (adl);

create table public.background_reports (
  id           bigint generated always as identity primary key,
  adl          text not null,
  report_data  jsonb,
  created_at   timestamptz not null default now()
);
create index background_reports_adl_idx on public.background_reports (adl, created_at desc);

create table public.adl_tlo_mappings (
  adl     text primary key,
  tlo_rt  text
);

create table public.suppressed_adls (
  id          bigint generated always as identity primary key,
  adl         bigint not null,
  created_at  timestamptz not null default now()
);
create unique index suppressed_adls_adl_key on public.suppressed_adls (adl);

create table public.suppressed_emails (
  id          bigint generated always as identity primary key,
  email       citext not null,
  reason      text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create unique index suppressed_emails_email_key on public.suppressed_emails (email);

-- =====================================================================
-- Messaging
-- =====================================================================

create table public.conversations (
  id                 bigint generated always as identity primary key,
  type               text,
  subject            text,
  initiator_user_id  bigint references public.users (id),
  recipient_user_id  bigint references public.users (id),
  recipient_adl      text,
  recipient_name     text,
  created_at         timestamptz not null default now()
);
create index conversations_initiator_idx on public.conversations (initiator_user_id);
create index conversations_recipient_idx on public.conversations (recipient_user_id);

create table public.messages (
  id                    bigint generated always as identity primary key,
  conversation_id       bigint not null references public.conversations (id) on delete cascade,
  sender_user_id        bigint references public.users (id),
  body                  text not null,
  read_at               timestamptz,
  sender_deleted_at     timestamptz,
  recipient_deleted_at  timestamptz,
  created_at            timestamptz not null default now()
);
create index messages_conversation_id_idx on public.messages (conversation_id, created_at);

-- =====================================================================
-- Horoscopes
-- =====================================================================

create table public.horoscopes (
  id                  bigint generated always as identity primary key,
  start_date          date not null,
  end_date            date not null,
  display_start_date  date,
  display_end_date    date,
  horoscope           text
);

create table public.horoscope_signs (
  horoscope_id  bigint not null references public.horoscopes (id) on delete cascade,
  sign          text not null,
  horoscope     text,
  affirmation   text,
  primary key (horoscope_id, sign)
);

-- =====================================================================
-- Directory (A–Z name and phone directories) and locations
-- =====================================================================

create table public.directory_builds (
  id             bigint generated always as identity primary key,
  generation     bigint not null,
  status         text not null default 'pending',
  chunks_total   integer,
  started_at     timestamptz,
  completed_at   timestamptz,
  chunk_doc_cap  integer
);
create unique index directory_builds_generation_key on public.directory_builds (generation);

create table public.directory_build_chunks (
  build_id      bigint not null references public.directory_builds (id) on delete cascade,
  chunk_id      bigint not null,
  lower_adl     bigint,
  upper_adl     bigint,
  cursor_adl    bigint,
  status        text not null default 'pending',
  claimed_by    text,
  heartbeat_at  timestamptz,
  docs_walked   bigint not null default 0,
  primary key (build_id, chunk_id)
);

create table public.directory_name_entries (
  generation    bigint not null,
  adl           bigint not null,
  lastname      text,
  firstname     text,
  state         text,
  city_slug     text,
  city_display  text,
  primary key (generation, adl)
);
create index directory_name_entries_lookup_idx on public.directory_name_entries (generation, lastname, firstname);

create table public.directory_lastnames (
  generation    bigint not null,
  letter        text not null,
  lastname      text not null,
  person_count  bigint not null default 0,
  primary key (generation, letter, lastname)
);

create table public.directory_phone_prefixes (
  generation    bigint not null,
  area_code     text not null,
  prefix        text not null,
  person_count  bigint not null default 0,
  primary key (generation, area_code, prefix)
);

create table public.locations (
  id          bigint generated always as identity primary key,
  key         text not null,
  kind        text not null,
  display     text not null,
  state       text,
  lat         double precision,
  lng         double precision,
  population  bigint
);
create unique index locations_key_key on public.locations (key);
create index locations_display_idx on public.locations (lower(display) text_pattern_ops);

-- =====================================================================
-- Admin
-- =====================================================================

create table public.admins (
  id                    bigint generated always as identity primary key,
  email                 citext not null unique,
  name                  text,
  password_hash         text,
  role                  text not null default 'support',
  status                text not null default 'active',
  must_change_password  boolean not null default true,
  created_at            timestamptz not null default now(),
  last_sign_in_at       timestamptz,
  session_hash          text,
  last_active_at        timestamptz
);

create table public.admin_audit_log (
  id           bigint generated always as identity primary key,
  created_at   timestamptz not null default now(),
  admin_id     bigint references public.admins (id),
  action       text not null,
  target_type  text,
  target_id    text,
  reason       text,
  details      jsonb
);
create index admin_audit_log_admin_id_idx on public.admin_audit_log (admin_id, created_at desc);
create index admin_audit_log_target_idx on public.admin_audit_log (target_type, target_id);

create table public.admin_user_notes (
  id          bigint generated always as identity primary key,
  user_id     bigint not null references public.users (id),
  admin_id    bigint references public.admins (id),
  text        text not null,
  created_at  timestamptz not null default now()
);
create index admin_user_notes_user_id_idx on public.admin_user_notes (user_id);

-- =====================================================================
-- updated_at triggers
-- =====================================================================

do $$
declare t text;
begin
  foreach t in array array[
    'users', 'email_preferences', 'billing_addresses', 'payment_methods',
    'subscriptions', 'suppressed_emails'
  ] loop
    execute format(
      'create trigger %I before update on public.%I for each row execute function public.set_updated_at()',
      t || '_set_updated_at', t
    );
  end loop;
end;
$$;

-- =====================================================================
-- Row level security: on everywhere, no policies yet (service role only)
-- =====================================================================

do $$
declare r record;
begin
  for r in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', r.tablename);
  end loop;
end;
$$;

commit;
