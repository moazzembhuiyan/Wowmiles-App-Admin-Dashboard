/** Placeholder shown while a page streams in, so navigation never flashes blank. */
export function PageSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="mx-auto flex max-w-[1440px] animate-pulse flex-col gap-6 px-4 pb-10 pt-8 md:px-8"
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-[138px] rounded-[18px] border border-hairline bg-surface" />
        ))}
      </div>
      <div className="h-[420px] rounded-[18px] border border-hairline bg-surface" />
    </div>
  );
}
