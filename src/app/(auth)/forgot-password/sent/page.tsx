import { SentView } from "@/features/auth/components/sent-view";
import { adminPortal, demoEmail } from "../../portal";

export const metadata = { title: `Check your email | ${adminPortal.name}` };

export default async function SentPage({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const { email } = await searchParams;
  return <SentView email={email || demoEmail} />;
}
