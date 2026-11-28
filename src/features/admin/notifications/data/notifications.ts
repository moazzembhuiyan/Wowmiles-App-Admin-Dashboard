export const notificationTabs = [
  { label: "Sent" as const, href: "/notifications" },
  { label: "Templates" as const, href: "/notifications/templates" },
];

export type Announcement = {
  id: string;
  title: string;
  type: string;
  audience: string;
  channel: string;
  sent: string;
  opened: string;
  openedTone: "warning" | "error" | "success";
};

export const announcements: Announcement[] = [
  { id: "a1", title: "Double miles on Emirates is live", type: "Campaign launch", audience: "All agents", channel: "Push + in-app", sent: "1 Nov", opened: "68%", openedTone: "warning" },
  { id: "a2", title: "WTM London: confirm attendance", type: "Event reminder", audience: "Registered agents", channel: "Push + email", sent: "3 Nov", opened: "91%", openedTone: "warning" },
  { id: "a3", title: "New course: Selling the Maldives", type: "Academy", audience: "All agents", channel: "In-app", sent: "28 Oct", opened: "42%", openedTone: "warning" },
  { id: "a4", title: "November invoices are available", type: "Finance", audience: "All suppliers", channel: "Email", sent: "1 Nov", opened: "74%", openedTone: "error" },
  { id: "a5", title: "Festive cruise push", type: "Campaign launch", audience: "All agents", channel: "Push + in-app", sent: "Scheduled 1 Dec", opened: "—", openedTone: "success" },
  { id: "a6", title: "Platform maintenance Sunday", type: "Operational", audience: "Everyone", channel: "In-app", sent: "Draft", opened: "—", openedTone: "success" },
  { id: "a7", title: "Tier benefits updated for Gold", type: "Loyalty", audience: "All agents", channel: "Push + in-app", sent: "24 Oct", opened: "63%", openedTone: "warning" },
  { id: "a8", title: "Supplier onboarding checklist", type: "Operational", audience: "New suppliers", channel: "Email", sent: "22 Oct", opened: "88%", openedTone: "warning" },
  { id: "a9", title: "Maldives fam trip applications", type: "Event reminder", audience: "Gold agents", channel: "Push + email", sent: "20 Oct", opened: "57%", openedTone: "warning" },
  { id: "a10", title: "October commission statement", type: "Finance", audience: "All suppliers", channel: "Email", sent: "1 Oct", opened: "71%", openedTone: "error" },
  { id: "a11", title: "Refer an agent, earn 500 miles", type: "Campaign launch", audience: "All agents", channel: "Push + in-app", sent: "28 Sep", opened: "49%", openedTone: "warning" },
  { id: "a12", title: "Security: new sign-in alerts", type: "Operational", audience: "Everyone", channel: "In-app", sent: "25 Sep", opened: "35%", openedTone: "warning" },
];
export const announcementTotal = 84;

export type Template = {
  id: string;
  name: string;
  detail: string;
  trigger: "Automatic" | "Manual";
  channel: string;
  audience: string;
  used: string;
};

export const templates: Template[] = [
  { id: "t1", name: "Booking approved", detail: "Miles are now available", trigger: "Automatic", channel: "Push + in-app", audience: "The agent", used: "1,642" },
  { id: "t2", name: "Correction requested", detail: "Supplier document needed", trigger: "Automatic", channel: "Push + in-app", audience: "The agent", used: "184" },
  { id: "t3", name: "Booking reversed", detail: "Miles taken back", trigger: "Automatic", channel: "Push + in-app", audience: "The agent", used: "62" },
  { id: "t4", name: "Tier reached", detail: "Gold or Platinum", trigger: "Automatic", channel: "Push + in-app", audience: "The agent", used: "96" },
  { id: "t5", name: "Campaign launch", detail: "Manual send", trigger: "Manual", channel: "Push + in-app", audience: "Chosen", used: "14" },
  { id: "t6", name: "Invoice available", detail: "Monthly", trigger: "Automatic", channel: "Email", audience: "Suppliers", used: "87" },
  { id: "t7", name: "Event reminder", detail: "24 hours before", trigger: "Automatic", channel: "Push + email", audience: "Registered agents", used: "58" },
  { id: "t8", name: "Course published", detail: "Manual send", trigger: "Manual", channel: "In-app", audience: "Chosen", used: "23" },
];
export const templateTotal = 19;

export const audiences = [
  { label: "All agents", reach: "1,284 consultants" },
  { label: "Registered agents", reach: "412 consultants" },
  { label: "Gold agents", reach: "186 consultants" },
  { label: "All suppliers", reach: "219 suppliers" },
  { label: "Everyone", reach: "1,503 accounts" },
];
export const channels = ["Push and in-app", "Push and email", "In-app", "Email"];
export const templateOptions = ["Campaign launch", "Event reminder", "Academy", "Finance", "Operational"];
export const linkTargets = ["Campaign detail", "Event detail", "Course detail", "Invoices", "None"];
