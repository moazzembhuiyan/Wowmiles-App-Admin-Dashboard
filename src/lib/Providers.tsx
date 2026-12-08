"use client";

import { AntdRegistry } from "@ant-design/nextjs-registry";
import { App, ConfigProvider } from "antd";
import enGB from "antd/locale/en_GB";
import NextTopLoader from "nextjs-toploader";
import type { ReactNode } from "react";
import { Toaster } from "react-hot-toast";
import { mainTheme } from "@/theme/mainTheme";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <AntdRegistry layer>
      <ConfigProvider theme={mainTheme} locale={enGB}>
        <App>{children}</App>
      </ConfigProvider>
      <NextTopLoader color="#3f4ab8" showSpinner={false} />
      <Toaster position="top-center" />
    </AntdRegistry>
  );
}
