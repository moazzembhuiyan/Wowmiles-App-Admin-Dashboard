/**
 * Tab badge counts: the seeded total for each tab, adjusted by how many rows
 * moved between buckets since the data was loaded.
 */
export function adjustedTabCounts<T, K extends string>(
  tabs: readonly { key: K; count: number }[],
  current: readonly T[],
  initial: readonly T[],
  bucketOf: (item: T) => K,
): Record<K, string> {
  const tally = (items: readonly T[]) => {
    const counts = Object.fromEntries(tabs.map((t) => [t.key, 0])) as Record<K, number>;
    items.forEach((item) => counts[bucketOf(item)]++);
    return counts;
  };
  const now = tally(current);
  const before = tally(initial);
  return Object.fromEntries(
    tabs.map((t) => [t.key, (t.count + now[t.key] - before[t.key]).toLocaleString("en")]),
  ) as Record<K, string>;
}
