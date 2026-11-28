export type ReportTab = "Agencies" | "Vendors" | "Loyalty" | "Engagement";

export const reportTabs: ReportTab[] = ["Agencies", "Vendors", "Loyalty", "Engagement"];

export const reportSubtitles: Record<ReportTab, string> = {
  Agencies: "How agencies and consultants are performing",
  Vendors: "Where the bookings and the commission come from",
  Loyalty: "Miles issued against miles redeemed",
  Engagement: "Campaigns, academy and events",
};

export type Kpi = { label: string; value: string; note: string };

export const reportKpis: Record<ReportTab, Kpi[]> = {
  Agencies: [
    { label: "Active agencies", value: "87", note: "6 awaiting verification" },
    { label: "Active consultants", value: "1,284", note: "412 booked this month" },
    { label: "Bookings", value: "1,642", note: "November to date" },
    { label: "Tracked value", value: "€2.4M", note: "Up 18% on October" },
  ],
  Vendors: [
    { label: "Active vendors", value: "87", note: "34 on the free tier" },
    { label: "Tracked bookings", value: "€2.4M", note: "Net of cancellations" },
    { label: "Commission earned", value: "€38,200", note: "Funds 382,000 miles" },
    { label: "Average rate", value: "1.1%", note: "Weighted by value" },
  ],
  Loyalty: [
    { label: "Issued this year", value: "4.1M", note: "Worth €410,000" },
    { label: "Redeemed", value: "2.86M", note: "69% of everything issued" },
    { label: "Outstanding", value: "1.24M", note: "€124,000 liability" },
    { label: "Average balance", value: "966", note: "Per active consultant" },
  ],
  Engagement: [
    { label: "Campaigns run", value: "14", note: "€18,400 of sponsor spend" },
    { label: "Courses completed", value: "872", note: "Across 28 courses" },
    { label: "Events attended", value: "318", note: "Across 11 events" },
    { label: "Miles from engagement", value: "486,200", note: "12% of everything issued" },
  ],
};

export type ReportColumn = { key: string; label: string; strong?: boolean; primary?: boolean };
export type ReportRow = Record<string, string>;

export type ReportTable = {
  columns: ReportColumn[];
  rows: ReportRow[];
  total: number;
  noun: string;
  /** key of the sub-label shown under the primary cell, if any */
  subKey?: string;
};

const agencyRows: ReportRow[] = [
  { agency: "Gulf Horizon Travel", sub: "Dubai, UAE", consultants: "14", bookings: "312", value: "€486,200", miles: "62,400", share: "20%" },
  { agency: "Pearl Voyages", sub: "Abu Dhabi, UAE", consultants: "9", bookings: "241", value: "€372,800", miles: "48,100", share: "15%" },
  { agency: "Levant Travel Co.", sub: "Beirut, Lebanon", consultants: "11", bookings: "198", value: "€291,400", miles: "38,600", share: "12%" },
  { agency: "Nordic Voyages AS", sub: "Oslo, Norway", consultants: "6", bookings: "164", value: "€248,900", miles: "31,200", share: "10%" },
  { agency: "Beverly Travel Ltd.", sub: "London, UK", consultants: "8", bookings: "142", value: "€204,100", miles: "26,800", share: "9%" },
  { agency: "Desert Rose Travel", sub: "Muscat, Oman", consultants: "5", bookings: "96", value: "€132,600", miles: "17,400", share: "6%" },
  { agency: "Cedar & Co. Travel", sub: "Amman, Jordan", consultants: "5", bookings: "88", value: "€121,300", miles: "15,900", share: "5%" },
  { agency: "Bosphorus Journeys", sub: "Istanbul, Turkey", consultants: "7", bookings: "81", value: "€112,000", miles: "14,200", share: "5%" },
  { agency: "Atlas Escapes", sub: "Casablanca, Morocco", consultants: "4", bookings: "63", value: "€94,500", miles: "11,800", share: "4%" },
  { agency: "Nile Star Tours", sub: "Cairo, Egypt", consultants: "6", bookings: "55", value: "€80,700", miles: "9,900", share: "3%" },
  { agency: "Gold Coast Holidays", sub: "Doha, Qatar", consultants: "3", bookings: "41", value: "€66,100", miles: "8,100", share: "3%" },
  { agency: "Jade Lantern Travel", sub: "Singapore", consultants: "2", bookings: "30", value: "€49,800", miles: "6,200", share: "2%" },
];

const vendorRows: ReportRow[] = [
  { vendor: "Emirates", sub: "Airline", category: "Airlines", bookings: "284", value: "€612,400", commission: "€3,062", rate: "0.5%" },
  { vendor: "Hilton Hotels", sub: "Hotel chain", category: "Hotel chain", bookings: "362", value: "€486,200", commission: "€2,431", rate: "0.5%" },
  { vendor: "MSC Cruises", sub: "Cruise line", category: "Cruises", bookings: "118", value: "€421,800", commission: "€2,109", rate: "0.5%" },
  { vendor: "Anantara Hotels", sub: "Luxury resorts", category: "Independent hotel", bookings: "196", value: "€318,600", commission: "€4,779", rate: "1.5%" },
  { vendor: "CiaoPass", sub: "City pass", category: "CiaoPass", bookings: "241", value: "€96,400", commission: "€1,446", rate: "1.5%" },
  { vendor: "Sixt Rent a Car", sub: "Car rental", category: "Car rental", bookings: "164", value: "€84,200", commission: "€842", rate: "1%" },
  { vendor: "Qatar Airways", sub: "Airline", category: "Airlines", bookings: "142", value: "€78,900", commission: "€395", rate: "0.5%" },
  { vendor: "Marriott Bonvoy", sub: "Hotel chain", category: "Hotel chain", bookings: "96", value: "€64,300", commission: "€322", rate: "0.5%" },
  { vendor: "Royal Caribbean", sub: "Cruise line", category: "Cruises", bookings: "41", value: "€52,100", commission: "€261", rate: "0.5%" },
  { vendor: "Six Senses", sub: "Luxury resorts", category: "Independent hotel", bookings: "38", value: "€47,800", commission: "€717", rate: "1.5%" },
  { vendor: "Hertz", sub: "Car rental", category: "Car rental", bookings: "52", value: "€31,600", commission: "€316", rate: "1%" },
  { vendor: "Klook", sub: "Experiences", category: "Experiences", bookings: "77", value: "€22,400", commission: "€336", rate: "1.5%" },
];

const loyaltyRows: ReportRow[] = [
  { month: "November", issued: "412,000", redeemed: "286,000", reversed: "18,400", net: "+107,600", outstanding: "1,240,000" },
  { month: "October", issued: "386,400", redeemed: "301,200", reversed: "12,800", net: "+72,400", outstanding: "1,132,400" },
  { month: "September", issued: "358,200", redeemed: "248,600", reversed: "9,400", net: "+100,200", outstanding: "1,060,000" },
  { month: "August", issued: "291,800", redeemed: "212,400", reversed: "14,200", net: "+65,200", outstanding: "959,800" },
  { month: "July", issued: "324,600", redeemed: "264,800", reversed: "7,600", net: "+52,200", outstanding: "894,600" },
  { month: "June", issued: "298,400", redeemed: "198,200", reversed: "11,000", net: "+89,200", outstanding: "842,400" },
  { month: "May", issued: "276,000", redeemed: "221,400", reversed: "8,800", net: "+45,800", outstanding: "753,200" },
  { month: "April", issued: "262,800", redeemed: "190,600", reversed: "10,200", net: "+62,000", outstanding: "707,400" },
  { month: "March", issued: "301,200", redeemed: "232,000", reversed: "9,000", net: "+60,200", outstanding: "645,400" },
  { month: "February", issued: "244,600", redeemed: "186,800", reversed: "6,400", net: "+51,400", outstanding: "585,200" },
  { month: "January", issued: "268,000", redeemed: "205,200", reversed: "7,200", net: "+55,600", outstanding: "533,800" },
  { month: "December", issued: "235,000", redeemed: "190,000", reversed: "5,000", net: "+40,000", outstanding: "478,200" },
];

const engagementRows: ReportRow[] = [
  { activity: "Double miles on Emirates", sub: "Live", type: "Campaign", period: "1–30 Nov", participants: "64 agents", miles: "18,400", funded: "Emirates" },
  { activity: "Emirates cabin product", sub: "Published", type: "Course", period: "Ongoing", participants: "284 agents", miles: "85,200", funded: "Beverly" },
  { activity: "World Travel Market London", sub: "Closed", type: "Event", period: "4–6 Nov", participants: "14 agents", miles: "7,000", funded: "Emirates" },
  { activity: "MSC fleet essentials", sub: "Published", type: "Course", period: "Ongoing", participants: "196 agents", miles: "49,000", funded: "Beverly" },
  { activity: "Maldives bonus", sub: "Ended", type: "Campaign", period: "1–31 Oct", participants: "41 agents", miles: "12,400", funded: "Anantara" },
  { activity: "Arabian Travel Market", sub: "Over limit", type: "Event", period: "18 Nov", participants: "0 agents", miles: "0", funded: "Beverly" },
  { activity: "Hilton brand academy", sub: "Published", type: "Course", period: "Ongoing", participants: "158 agents", miles: "31,600", funded: "Hilton" },
  { activity: "Cruise season kickoff", sub: "Ended", type: "Campaign", period: "1–30 Sep", participants: "52 agents", miles: "14,800", funded: "MSC" },
  { activity: "ITB Berlin roadshow", sub: "Closed", type: "Event", period: "12 Oct", participants: "22 agents", miles: "11,000", funded: "Beverly" },
  { activity: "Luxury selling masterclass", sub: "Published", type: "Course", period: "Ongoing", participants: "121 agents", miles: "24,200", funded: "Anantara" },
  { activity: "Winter city breaks", sub: "Live", type: "Campaign", period: "15 Nov–15 Dec", participants: "37 agents", miles: "9,600", funded: "CiaoPass" },
  { activity: "Gulf agents summit", sub: "Closed", type: "Event", period: "22 Oct", participants: "48 agents", miles: "24,000", funded: "Emirates" },
];

export const reportTables: Record<ReportTab, ReportTable> = {
  Agencies: {
    noun: "agencies",
    total: 87,
    subKey: "sub",
    rows: agencyRows,
    columns: [
      { key: "agency", label: "Agency", primary: true },
      { key: "consultants", label: "Consultants" },
      { key: "bookings", label: "Bookings" },
      { key: "value", label: "Tracked value" },
      { key: "miles", label: "Miles earned", strong: true },
      { key: "share", label: "Share" },
    ],
  },
  Vendors: {
    noun: "vendors",
    total: 87,
    subKey: "sub",
    rows: vendorRows,
    columns: [
      { key: "vendor", label: "Vendor", primary: true },
      { key: "category", label: "Category" },
      { key: "bookings", label: "Bookings" },
      { key: "value", label: "Tracked value" },
      { key: "commission", label: "Commission", strong: true },
      { key: "rate", label: "Rate" },
    ],
  },
  Loyalty: {
    noun: "months",
    total: 12,
    rows: loyaltyRows,
    columns: [
      { key: "month", label: "Month", primary: true },
      { key: "issued", label: "Issued" },
      { key: "redeemed", label: "Redeemed" },
      { key: "reversed", label: "Reversed" },
      { key: "net", label: "Net", strong: true },
      { key: "outstanding", label: "Outstanding" },
    ],
  },
  Engagement: {
    noun: "activities",
    total: 53,
    subKey: "sub",
    rows: engagementRows,
    columns: [
      { key: "activity", label: "Activity", primary: true },
      { key: "type", label: "Type" },
      { key: "period", label: "Period" },
      { key: "participants", label: "Participants" },
      { key: "miles", label: "Miles issued", strong: true },
      { key: "funded", label: "Funded by" },
    ],
  },
};
