import { Button, Field, Overlay, Textarea } from "@/components/ui";
import type { Template } from "@/features/admin/notifications/types";

export function TemplateEditor({
  template,
  onClose,
}: {
  template: Template;
  onClose: () => void;
}) {
  return (
    <Overlay
      title={template.name}
      subtitle="Wording comes from the notification locale files and is read only here"
      onClose={onClose}
      footer={
<Button onClick={onClose}>Close</Button>
      }
    >
      <Field label="Message">
        <Textarea readOnly defaultValue={template.detail} rows={4} />
      </Field>
    </Overlay>
  );
}
