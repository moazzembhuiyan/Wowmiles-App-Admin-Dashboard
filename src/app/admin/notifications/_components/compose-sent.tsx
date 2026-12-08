import { CheckCircle2 } from "lucide-react";
import { Card, LinkButton } from "@/components/ui";

/** Confirmation shown after an announcement is sent, scheduled or saved as a draft. */
export function ComposeSent({ heading, message }: { heading: string; message: string }) {
  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pt-8 md:px-8">
      <Card className="mx-auto w-full max-w-[520px]">
        <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
          <CheckCircle2 size={40} className="text-success-ink" />
          <h2 className="text-[20px] font-semibold text-ink">{heading}</h2>
          <p className="text-[14px] leading-5 text-ink-tertiary">{message}</p>
          <LinkButton href="/admin/notifications" className="mt-3">
            Back to notifications
          </LinkButton>
        </div>
      </Card>
    </div>
  );
}
