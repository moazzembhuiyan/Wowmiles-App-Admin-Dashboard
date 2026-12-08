import { PageMeta } from "@/components/layout/page-meta";
import { Card, PageBody } from "@/components/ui";

type Props = { title: string; subtitle: string; message: string };

/** Honest placeholder for portal pages whose backend does not exist yet. */
export function NotAvailable({ title, subtitle, message }: Props) {
  return (
    <>
      <PageMeta title={title} subtitle={subtitle} />
      <PageBody>
        <Card className="px-5 py-12 text-center">
          <p className="text-[14px] font-semibold text-ink-tertiary">Not available yet</p>
          <p className="mt-1 text-[12px] text-ink-tertiary">{message}</p>
        </Card>
      </PageBody>
    </>
  );
}
