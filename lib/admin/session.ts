import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "styled_admin";
const SESSION_SECONDS = 7 * 24 * 60 * 60;

export function isAdminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

const sha256 = (value: string) => createHash("sha256").update(value).digest();

export function isCorrectPassword(input: string) {
  if (!isAdminConfigured()) return false;
  return timingSafeEqual(sha256(input), sha256(process.env.ADMIN_PASSWORD!));
}

// The key includes the password, so changing ADMIN_PASSWORD signs everyone out.
// The service role key keeps a leaked cookie from being used to guess the password.
function sign(payload: string) {
  const key = sha256(`${process.env.ADMIN_PASSWORD}:${process.env.SUPABASE_SERVICE_ROLE_KEY}`);
  return createHmac("sha256", key).update(payload).digest("base64url");
}

export async function createSession() {
  const expires = String(Date.now() + SESSION_SECONDS * 1000);
  (await cookies()).set(COOKIE_NAME, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE_NAME);
}

export async function hasSession() {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token || !isAdminConfigured()) return false;
  const [expires, signature] = token.split(".");
  if (!expires || !signature) return false;
  const expected = Buffer.from(sign(expires));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return false;
  return Number(expires) > Date.now();
}
