export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="flex animate-pulse flex-col gap-4">
      <div className="h-8 w-40 rounded-lg bg-surface-alt" />
      <div className="h-12 rounded-xl bg-surface-alt" />
      <div className="h-12 rounded-xl bg-surface-alt" />
      <div className="h-12 rounded-xl bg-surface-alt" />
    </div>
  );
}
