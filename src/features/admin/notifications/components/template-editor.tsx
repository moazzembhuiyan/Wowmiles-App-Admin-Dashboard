import { Button, Field, Overlay, Textarea } from "@/components/ui";
import type { Template } from "@/features/admin/notifications/data/notifications";

export function TemplateEditor({
  template,
  onClose,
  onSave,
}: {
  template: Template;
  onClose: () => void;
  onSave: () => void;
}) {
  return (
    <Overlay
      title={template.name}
      subtitle="Edit template wording"
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={onSave}>
            Save
          </Button>
        </>
      }
    >
      <Field label="Message">
        <Textarea defaultValue={template.detail} rows={4} />
      </Field>
    </Overlay>
  );
}
