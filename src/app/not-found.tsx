import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
      <p className="text-sm font-semibold text-brand">404</p>
      <h1 className="text-2xl font-semibold text-ink">Page not found</h1>
      <p className="text-ink-tertiary">The page you opened does not exist or has moved.</p>
      <Link href="/" className="font-semibold text-brand hover:underline">
        Go to your dashboard
      </Link>
    </div>
  );
}
