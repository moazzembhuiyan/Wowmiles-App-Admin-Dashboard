const grouped = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export const formatNumber = (value: number) => grouped.format(value);

/** `€3,210`, with a true minus sign for negatives. */
export const formatEuro = (value: number) => `${value < 0 ? "−" : ""}€${grouped.format(Math.abs(value))}`;

/** Splits `total` proportionally to `weights`; the last part absorbs rounding so the parts always sum to `total`. */
export function allocate(total: number, weights: number[]): number[] {
  const weightSum = weights.reduce((sum, w) => sum + w, 0);
  let remaining = total;
  return weights.map((weight, i) => {
    const part = i === weights.length - 1 ? remaining : Math.round((total * weight) / weightSum);
    remaining -= part;
    return part;
  });
}
