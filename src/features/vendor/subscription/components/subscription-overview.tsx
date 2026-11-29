import { NotAvailable } from "@/features/vendor/not-available";

export function SubscriptionOverview() {
  return (
    <NotAvailable
      title="Subscription"
      subtitle="Your yearly fee for being on WowMiles, separate from your commission"
      message="Your plan, renewal date and agreement will appear here once billing is connected. Contact support for questions about your plan."
    />
  );
}
