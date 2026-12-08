"use client";

import { Button, Result } from "antd";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Result status="error" title="Something went wrong" subTitle="Try again. If it keeps happening, reload the page." extra={<Button onClick={reset}>Try again</Button>} />
    </div>
  );
}
