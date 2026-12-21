"use server";

// Server actions that read and write the Supabase database.
// When DATABASE_URL is not set the site falls back to the local demo session,
// so every action first checks `dbEnabled()`.
import { getPerson, people } from "@/lib/data";
import type { Session } from "@/lib/session";
import { sql } from "@/server/db";
import { clientIp, currentUser, endSession, hashPassword, startSession, verifyPassword, visitorId } from "@/server/auth";

const dbEnabled = () => Boolean(process.env.DATABASE_URL);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Result = { ok: true; session: Session } | { ok: false; error: string };
export type SessionPayload = { db: false } | { db: true; session: Session };

const bySlugAdl = new Map(people.map((p) => [String(p.adl), p.slug]));

async function sessionFor(userId: number, base: { email: string; firstName: string; lastName: string }): Promise<Session> {
  const db = sql();
  const [sub] = await db`
    select s.id from subscriptions s join plans p on p.id = s.plan_id
    where s.user_id = ${userId} and p.tier = 'unlimited' and s.status = 'active'
      and (s.next_billing_date is null or s.next_billing_date > now())
    limit 1`;
  const pulls = await db`select distinct adl from report_pulls where user_id = ${userId}`;
  const searches = await db`
    select filters, searched_at from searches where searcher_user_id = ${userId}
    order by searched_at desc limit 10`;
  return {
    loggedIn: true,
    email: base.email,
    firstName: base.firstName,
    lastName: base.lastName,
    phone: "",
    plan: sub ? "unlimited" : "none",
    unlocked: pulls.map((r) => bySlugAdl.get(r.adl)).filter((s): s is string => Boolean(s)),
    recent: searches.map((r) => ({
      first: r.filters?.firstName ?? "",
      last: r.filters?.lastName ?? "",
      location: r.filters?.location ?? "",
      at: new Date(r.searched_at).getTime(),
    })),
  };
}

/** Current signed-in state, read from the session cookie. */
export async function getSessionAction(): Promise<SessionPayload> {
  if (!dbEnabled()) return { db: false };
  const u = await currentUser();
  if (!u) return { db: true, session: { loggedIn: false, email: "", firstName: "", lastName: "", phone: "", plan: "none", unlocked: [], recent: [] } };
  return { db: true, session: await sessionFor(u.id, u) };
}

export async function registerAction(input: { email: string; password: string; firstName: string; lastName: string }): Promise<Result> {
  if (!dbEnabled()) return { ok: false, error: "nodb" };
  const email = input.email.trim().toLowerCase();
  const firstName = input.firstName.trim();
  const lastName = input.lastName.trim();
  if (!EMAIL_RE.test(email)) return { ok: false, error: "Enter a valid email address." };
  if (!firstName || !lastName) return { ok: false, error: "Enter your first and last name." };
  if (input.password.length < 8) return { ok: false, error: "Use at least 8 characters for your password." };

  const db = sql();
  const [existing] = await db`select id from users where email = ${email} and deleted_at is null`;
  if (existing) return { ok: false, error: "An account with this email already exists. Log in instead." };

  const hash = await hashPassword(input.password);
  const ip = await clientIp();
  const user = await db.begin(async (tx) => {
    const [u] = await tx`
      insert into users (email, password_hash, first_name, last_name, signup_ip_address)
      values (${email}, ${hash}, ${firstName}, ${lastName}, ${ip})
      returning id`;
    await tx`insert into email_preferences (user_id) values (${u.id})`;
    return u;
  });
  const id = Number(user.id);
  await startSession(id);
  return { ok: true, session: await sessionFor(id, { email, firstName, lastName }) };
}

export async function loginAction(input: { email: string; password: string }): Promise<Result> {
  if (!dbEnabled()) return { ok: false, error: "nodb" };
  const email = input.email.trim().toLowerCase();
  const [u] = await sql()`
    select id, email, password_hash, coalesce(first_name, '') as first_name, coalesce(last_name, '') as last_name, status
    from users where email = ${email} and deleted_at is null`;
  const ok = await verifyPassword(input.password, u?.password_hash ?? null);
  if (!u || !ok) return { ok: false, error: "That email and password don't match an account." };
  if (u.status !== "active") return { ok: false, error: "This account is not active. Contact support." };
  const id = Number(u.id);
  await startSession(id);
  return { ok: true, session: await sessionFor(id, { email: u.email, firstName: u.first_name, lastName: u.last_name }) };
}

export async function logoutAction() {
  if (dbEnabled()) await endSession();
}

/** Records a name search (and the records it returned) in searches / search_results. */
export async function logSearchAction(q: { firstName: string; lastName: string; location?: string; ageMin?: number; ageMax?: number; resultSlugs: string[] }) {
  if (!dbEnabled() || (!q.firstName && !q.lastName)) return;
  const db = sql();
  const u = await currentUser();
  const vid = await visitorId();
  const ip = await clientIp();
  const query = [q.firstName, q.lastName].filter(Boolean).join(" ");
  const filters = { firstName: q.firstName, lastName: q.lastName, location: q.location ?? "", ageMin: q.ageMin ?? null, ageMax: q.ageMax ?? null };
  const [s] = await db`
    insert into searches (searcher_user_id, searcher_ip, search_query, filters, tracking_visitor_id, location_name)
    values (${u?.id ?? null}, ${ip}, ${query}, ${db.json(filters)}, ${vid}, ${q.location || null})
    returning id`;
  const adls = q.resultSlugs.slice(0, 50).map((slug) => getPerson(slug)?.adl).filter((a): a is number => a != null);
  if (adls.length) {
    await db`
      insert into search_results (subject_adl, search_id, searcher_user_id, searcher_ip)
      select unnest(${adls}::bigint[]), ${s.id}, ${u?.id ?? null}, ${ip}`;
  }
}

/** Records that a contact file was opened, for "who's searching for you". */
export async function logProfileViewAction(slug: string, referrer: string) {
  const p = getPerson(slug);
  if (!dbEnabled() || !p) return;
  const u = await currentUser();
  let source = "direct";
  try {
    if (referrer) source = new URL(referrer).pathname.startsWith("/search") ? "search" : "internal";
  } catch {}
  await sql()`
    insert into profile_views (subject_adl, viewer_user_id, ip_address, tracking_visitor_id, referrer_source, referrer_raw, location_name)
    values (${p.adl}, ${u?.id ?? null}, ${await clientIp()}, ${await visitorId()}, ${source}, ${referrer.slice(0, 500) || null}, ${`${p.city}, ${p.state}`})`;
}

/**
 * Records a purchase. No payment provider is connected yet, so no money moves and
 * no card details are stored: this writes the subscription / transaction rows a
 * successful payment would create.
 */
export async function purchaseAction(input: { plan: "unlimited" | "single"; personSlug: string }): Promise<Result> {
  if (!dbEnabled()) return { ok: false, error: "nodb" };
  const u = await currentUser();
  if (!u) return { ok: false, error: "login" };
  const person = getPerson(input.personSlug);
  const db = sql();
  const tier = input.plan === "unlimited" ? "unlimited" : "single";
  const [plan] = await db`select id from plans where tier = ${tier} and not is_trial order by id limit 1`;
  if (!plan) return { ok: false, error: "Plans are missing. Run supabase/migrations/20261221100000_seed_plans.sql." };

  await db.begin(async (tx) => {
    if (tier === "unlimited") {
      const [sub] = await tx`
        insert into subscriptions (user_id, plan_id, status, next_billing_date)
        values (${u.id}, ${plan.id}, 'active', now() + interval '30 days')
        returning id, next_billing_date`;
      const [t] = await tx`
        insert into transactions (user_id, subscription_id, cycle, amount, completed_at)
        values (${u.id}, ${sub.id}, 1, 495, now()) returning id`;
      await tx`
        insert into subscription_records (subscription_id, transaction_id, tier, period_start, period_end)
        values (${sub.id}, ${t.id}, 'unlimited', now(), ${sub.next_billing_date})`;
    } else {
      if (!person) throw new Error("Unknown contact file");
      await tx`insert into transactions (user_id, amount, completed_at) values (${u.id}, 995, now())`;
      await tx`insert into report_pulls (user_id, adl) values (${u.id}, ${String(person.adl)})`;
    }
  });
  return { ok: true, session: await sessionFor(u.id, u) };
}

/** Cancels the member's active Unlimited subscription. */
export async function cancelMembershipAction(): Promise<Result> {
  if (!dbEnabled()) return { ok: false, error: "nodb" };
  const u = await currentUser();
  if (!u) return { ok: false, error: "login" };
  await sql()`
    update subscriptions set status = 'cancelled', cancel_date = now()
    where user_id = ${u.id} and status = 'active'`;
  return { ok: true, session: await sessionFor(u.id, u) };
}
