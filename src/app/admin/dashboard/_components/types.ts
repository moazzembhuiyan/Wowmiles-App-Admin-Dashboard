export type Metric = {
  label: string;
  value: string;
  detail: string;
  tone?: "warning" | "danger";
};

export type AttentionItem = {
  title: string;
  detail: string;
  age: string;
  tone: "warning" | "error" | "neutral";
  href?: string;
};

export type FundHealthRow = { label: string; value: string; tone?: "negative" | "positive" };

export type DashboardData = { metrics: Metric[]; attention: AttentionItem[]; fundHealth: FundHealthRow[] };
