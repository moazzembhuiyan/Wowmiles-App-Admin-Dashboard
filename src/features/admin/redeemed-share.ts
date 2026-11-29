/** Redeemed miles as a share of earned miles, shown the same way on the dashboard and in Reports. A share above 100 means older miles were spent in the period, so it is capped. */
export const redeemedOfEarned = (pct: number) => `${Math.min(pct, 100)}% of earned miles`;
