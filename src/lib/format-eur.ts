const eurFormat = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

/** Whole-euro amount, e.g. 8000 -> "€8,000". */
export function formatEur(amount: number): string {
  return eurFormat.format(amount);
}
