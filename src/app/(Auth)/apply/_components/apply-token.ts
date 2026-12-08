/**
 * The signup token returned by step 1. OLD kept it in an httpOnly cookie set by a server action;
 * with the calls now made from the browser it lives in sessionStorage for this tab only, for one hour.
 */
const KEY = "wm_apply_token";
const TTL_MS = 60 * 60 * 1000;

export function saveApplyToken(token: string) {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify({ token, expires: Date.now() + TTL_MS }));
  } catch {
    // Storage blocked: the applicant has to restart from step 1.
  }
}

export function readApplyToken(): string | null {
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (!raw) return null;
    const { token, expires } = JSON.parse(raw) as { token: string; expires: number };
    if (Date.now() > expires) {
      window.sessionStorage.removeItem(KEY);
      return null;
    }
    return token;
  } catch {
    return null;
  }
}

export function clearApplyToken() {
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
}
