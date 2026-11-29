import type { AdminRole } from "./permissions";
import type { Role } from "./roles";

/** What the dashboard keeps per signed-in user. It lives only inside the encrypted session cookie. */
export type Session = {
  role: Role;
  adminRole: AdminRole | null;
  name: string;
  email: string;
  accessToken: string;
  /** Access token expiry, epoch seconds. */
  accessExp: number;
  refreshToken: string;
  /** Refresh token expiry, epoch seconds. This is also the cookie lifetime. */
  refreshExp: number;
  /** Invited account still on its emailed temporary password: only /set-password is reachable. */
  mustChangePassword?: boolean;
};

const enc = new TextEncoder();
const dec = new TextDecoder();
const IV_BYTES = 12;

function secret(): string {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("SESSION_SECRET must be set to at least 32 characters.");
  return value;
}

async function key(): Promise<CryptoKey> {
  const digest = await crypto.subtle.digest("SHA-256", enc.encode(secret()));
  return crypto.subtle.importKey("raw", digest, "AES-GCM", false, ["encrypt", "decrypt"]);
}

const toB64 = (bytes: Uint8Array) => Buffer.from(bytes).toString("base64url");
const fromB64 = (value: string) => new Uint8Array(Buffer.from(value, "base64url"));

/** Authenticated encryption (AES-256-GCM): the cookie can be neither read nor altered by the browser. */
export async function sealSession(session: Session): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const body = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await key(), enc.encode(JSON.stringify(session)));
  return `${toB64(iv)}.${toB64(new Uint8Array(body))}`;
}

export async function openSession(value: string | undefined): Promise<Session | null> {
  if (!value) return null;
  const [iv, body] = value.split(".");
  if (!iv || !body) return null;
  try {
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(iv) }, await key(), fromB64(body));
    const session = JSON.parse(dec.decode(plain)) as Session;
    if (!session.accessToken || session.refreshExp * 1000 <= Date.now()) return null;
    return session;
  } catch {
    return null;
  }
}

/** Expiry (epoch seconds) of a JWT, read without verifying: the backend verifies it on every call. */
export function jwtExp(token: string): number {
  try {
    const payload = JSON.parse(dec.decode(fromB64(token.split(".")[1] ?? ""))) as { exp?: number };
    return typeof payload.exp === "number" ? payload.exp : 0;
  } catch {
    return 0;
  }
}

export function cookieOptions(refreshExp: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    expires: new Date(refreshExp * 1000),
  };
}
