import { emptyDraft, type ApplicationDraft } from "./application";

const STORAGE_KEY = "wm_partner_application";

let cache: ApplicationDraft | null = null;
const listeners = new Set<() => void>();

function load(): ApplicationDraft {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    return raw ? { ...emptyDraft, ...(JSON.parse(raw) as Partial<ApplicationDraft>) } : emptyDraft;
  } catch {
    return emptyDraft;
  }
}

function commit(next: ApplicationDraft) {
  cache = next;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage can be blocked; the in-memory copy still carries the draft between steps.
  }
  listeners.forEach((notify) => notify());
}

/**
 * Application draft shared by both steps. Lives in memory and mirrors to
 * sessionStorage so a reload mid-application keeps what was entered.
 * Shaped for `useSyncExternalStore`.
 */
export const draftStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot: (): ApplicationDraft => (cache ??= load()),
  getServerSnapshot: (): ApplicationDraft => emptyDraft,
  update: (patch: Partial<ApplicationDraft>) => commit({ ...draftStore.getSnapshot(), ...patch }),
  clear: () => commit(emptyDraft),
};
