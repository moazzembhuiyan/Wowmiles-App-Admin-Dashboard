import type { ThemeConfig } from "antd";

/** Ant Design theme from the WowMiles design tokens (same values as src/app/globals.css). */
export const mainTheme: ThemeConfig = {
  token: {
    colorPrimary: "#3f4ab8",
    colorInfo: "#1570ef",
    colorSuccess: "#12b76a",
    colorWarning: "#dc6803",
    colorError: "#d92d20",
    colorText: "#1b2130",
    colorTextSecondary: "#586174",
    colorBorder: "#e4e7ee",
    colorBorderSecondary: "#e4e7ee",
    colorBgLayout: "#f8f9fb",
    borderRadius: 10,
    fontFamily: "var(--font-jakarta), ui-sans-serif, system-ui, sans-serif",
    fontSize: 14,
    controlHeight: 40,
  },
  components: {
    Layout: {
      siderBg: "#ffffff",
      headerBg: "#ffffff",
      bodyBg: "#f8f9fb",
    },
    Menu: {
      itemBg: "transparent",
      itemColor: "#586174",
      itemHoverBg: "#eef0fc",
      itemHoverColor: "#3f4ab8",
      itemSelectedBg: "#eef0fc",
      itemSelectedColor: "#3f4ab8",
      groupTitleColor: "#98a1b3",
      groupTitleFontSize: 11,
      iconSize: 18,
      itemHeight: 40,
      itemMarginBlock: 2,
      itemBorderRadius: 10,
    },
    Table: {
      headerBg: "#f8f9fb",
      headerColor: "#586174",
      headerSplitColor: "transparent",
      rowHoverBg: "#f8f9fb",
      cellFontSize: 14,
      borderColor: "#e4e7ee",
    },
    Card: {
      borderRadiusLG: 16,
    },
    Tabs: {
      itemActiveColor: "#3f4ab8",
      itemSelectedColor: "#3f4ab8",
      inkBarColor: "#3f4ab8",
    },
  },
};
