/** Client-side idempotency key; create once per user intent and reuse it on retry. */
export const newKey = () => crypto.randomUUID();
