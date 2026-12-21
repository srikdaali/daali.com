import "server-only";
import { createHash, randomBytes, randomUUID, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies, headers } from "next/headers";
import { sql } from "./db";

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;
export const SESSION_COOKIE = "daali_session";
export const VISITOR_COOKIE = "daali_vid";
const SESSION_DAYS = 30;

// ---- passwords (scrypt, stored as scrypt$<salt>$<hash>) ----
export async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  const hash = await scrypt(pw, salt, 64);
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export async function verifyPassword(pw: string, stored: string | null) {
  if (!stored?.startsWith("scrypt$")) return false;
  const [, s, h] = stored.split("$");
  const expected = Buffer.from(h, "base64");
  const actual = await scrypt(pw, Buffer.from(s, "base64"), expected.length);
  return timingSafeEqual(actual, expected);
}

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

export async function clientIp() {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || null;
  return ip && /^[0-9a-fA-F:.]+$/.test(ip) ? ip : null;
}

/** Anonymous visitor id kept in a cookie so searches can be tied together before sign-up. */
export async function visitorId() {
  const jar = await cookies();
  let id = jar.get(VISITOR_COOKIE)?.value;
  if (!id || !/^[0-9a-f-]{36}$/.test(id)) {
    id = randomUUID();
    jar.set(VISITOR_COOKIE, id, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 365 });
  }
  return id;
}

// ---- sessions: random token in an httpOnly cookie, only its hash in auth_credentials ----
export async function startSession(userId: number) {
  const db = sql();
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + SESSION_DAYS * 864e5);
  const vid = await visitorId();
  const ip = await clientIp();
  const [cred] = await db`
    insert into auth_credentials (user_id, cookie_hash, expires_at)
    values (${userId}, ${sha256(token)}, ${expires}) returning id`;
  await db`
    insert into user_sessions (user_id, credential_id, tracking_visitor_id, ip_address)
    values (${userId}, ${cred.id}, ${vid}, ${ip})`;
  await db`
    insert into user_tracking (user_id, tracking_visitor_id) values (${userId}, ${vid})
    on conflict do nothing`;
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", expires,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await sql()`delete from auth_credentials where cookie_hash = ${sha256(token)}`;
  jar.delete(SESSION_COOKIE);
}

export type CurrentUser = { id: number; email: string; firstName: string; lastName: string; credentialId: string };

export async function currentUser(): Promise<CurrentUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const db = sql();
  const [u] = await db`
    select u.id, u.email, coalesce(u.first_name, '') as first_name, coalesce(u.last_name, '') as last_name, c.id as credential_id
    from auth_credentials c join users u on u.id = c.user_id
    where c.cookie_hash = ${sha256(token)}
      and (c.expires_at is null or c.expires_at > now())
      and u.deleted_at is null and u.status = 'active'`;
  if (!u) return null;
  await db`update user_sessions set last_seen_at = now() where credential_id = ${u.credential_id} and last_seen_at < now() - interval '5 minutes'`;
  return { id: Number(u.id), email: u.email, firstName: u.first_name, lastName: u.last_name, credentialId: u.credential_id };
}
