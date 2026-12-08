import { SentView } from "../../_components/sent-view";
import { adminPortal } from "../../_components/portals";

export const metadata = { title: `Check your email | ${adminPortal.name}` };

export default async function SentPage({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const { email } = await searchParams;
  return <SentView email={email ?? "that address"} />;
}
