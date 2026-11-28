export type AgencyStatus = "Needs review" | "Document unclear" | "Active" | "Rejected" | "Suspended";
export type AgencyBucket = "pending" | "active" | "rejected";

export type Agency = {
  id: string;
  name: string;
  legalName: string;
  location: string;
  country: string;
  verificationRoute: string;
  routeType: string;
  routeNumber: string;
  contactName: string;
  contactEmail: string;
  submitted: string;
  submittedOn: string;
  agents: number;
  status: AgencyStatus;
  showInPendingView?: boolean;
  document: { title: string; file: string; size: string };
  failedCheck?: string;
};

type Seed = Omit<Agency, "legalName" | "routeType" | "routeNumber" | "document" | "country"> & {
  legalSuffix?: string;
  docTitle: string;
  docFile: string;
  routeType: string;
  routeNumber: string;
};

const seeds: Seed[] = [
  { id: "1", name: "Gulf Horizon Travel", legalSuffix: "LLC", location: "Dubai, United Arab Emirates", verificationRoute: "IATA · 23-4 5678 9", routeType: "IATA number", routeNumber: "23-4 5678 9", contactName: "Mariam Al Fahim", contactEmail: "mariam@gulfhorizon.ae", submitted: "3 days ago", submittedOn: "31 October 2026", agents: 4, status: "Needs review", docTitle: "IATA certificate uploaded", docFile: "iata-certificate-2026.pdf" },
  { id: "2", name: "Nordic Voyages AS", location: "Oslo, Norway", verificationRoute: "VAT · NO-998 211", routeType: "VAT number", routeNumber: "NO-998 211", contactName: "Thomas Keller", contactEmail: "thomas@nordicvoyages.no", submitted: "2 days ago", submittedOn: "1 November 2026", agents: 2, status: "Needs review", docTitle: "VAT registration uploaded", docFile: "vat-registration-no.pdf" },
  { id: "3", name: "Levant Travel Co.", location: "Beirut, Lebanon", verificationRoute: "Chamber of Commerce", routeType: "Chamber of Commerce", routeNumber: "BEY-441 902", contactName: "Sofia Marchetti", contactEmail: "sofia@levanttravel.lb", submitted: "1 day ago", submittedOn: "2 November 2026", agents: 7, status: "Needs review", docTitle: "Chamber of Commerce extract uploaded", docFile: "chamber-extract-beirut.pdf" },
  { id: "4", name: "Pearl Voyages", location: "Doha, Qatar", verificationRoute: "Trade licence", routeType: "Trade licence", routeNumber: "QA-2210 774", contactName: "Khalid Al Thani", contactEmail: "khalid@pearlvoyages.qa", submitted: "1 day ago", submittedOn: "2 November 2026", agents: 3, status: "Document unclear", docTitle: "Trade licence uploaded", docFile: "trade-licence-scan.pdf", failedCheck: "Name matches certificate" },
  { id: "5", name: "Beverly Travel Ltd.", legalSuffix: "", location: "Dhaka, Bangladesh", verificationRoute: "IATA · 91-2 3344 5", routeType: "IATA number", routeNumber: "91-2 3344 5", contactName: "Rafiq Hasan", contactEmail: "rafiq@beverlytravel.com.bd", submitted: "4 Sep 2026", submittedOn: "4 September 2026", agents: 12, status: "Active", showInPendingView: true, docTitle: "IATA certificate uploaded", docFile: "iata-certificate-beverly.pdf" },
  { id: "6", name: "Atlas Journeys", location: "Marrakech, Morocco", verificationRoute: "Trade licence", routeType: "Trade licence", routeNumber: "MA-33 1820", contactName: "Yasmine Bennani", contactEmail: "yasmine@atlasjourneys.ma", submitted: "4 days ago", submittedOn: "30 October 2026", agents: 5, status: "Needs review", docTitle: "Trade licence uploaded", docFile: "licence-atlas.pdf" },
  { id: "7", name: "Sakura Escapes", location: "Osaka, Japan", verificationRoute: "IATA · 40-1 2290 3", routeType: "IATA number", routeNumber: "40-1 2290 3", contactName: "Haruka Mori", contactEmail: "haruka@sakuraescapes.jp", submitted: "5 days ago", submittedOn: "29 October 2026", agents: 6, status: "Needs review", docTitle: "IATA certificate uploaded", docFile: "iata-sakura.pdf" },
  { id: "8", name: "Andes Trails", location: "Lima, Peru", verificationRoute: "VAT · PE-120 887", routeType: "VAT number", routeNumber: "PE-120 887", contactName: "Lucia Paredes", contactEmail: "lucia@andestrails.pe", submitted: "5 days ago", submittedOn: "29 October 2026", agents: 2, status: "Document unclear", docTitle: "VAT registration uploaded", docFile: "vat-andes.pdf", failedCheck: "Name matches certificate" },
  { id: "9", name: "Cape Meridian Travel", location: "Cape Town, South Africa", verificationRoute: "IATA · 55-8 1001 2", routeType: "IATA number", routeNumber: "55-8 1001 2", contactName: "Naledi Dube", contactEmail: "naledi@capemeridian.co.za", submitted: "12 Aug 2026", submittedOn: "12 August 2026", agents: 9, status: "Active", docTitle: "IATA certificate uploaded", docFile: "iata-cape-meridian.pdf" },
  { id: "10", name: "Harbour & Co.", location: "Sydney, Australia", verificationRoute: "IATA · 61-4 7712 0", routeType: "IATA number", routeNumber: "61-4 7712 0", contactName: "Oliver Grant", contactEmail: "oliver@harbourco.com.au", submitted: "2 Aug 2026", submittedOn: "2 August 2026", agents: 14, status: "Active", docTitle: "IATA certificate uploaded", docFile: "iata-harbour.pdf" },
  { id: "11", name: "Saffron Routes", location: "Mumbai, India", verificationRoute: "VAT · IN-770 421", routeType: "VAT number", routeNumber: "IN-770 421", contactName: "Anika Rao", contactEmail: "anika@saffronroutes.in", submitted: "21 Jul 2026", submittedOn: "21 July 2026", agents: 8, status: "Active", docTitle: "VAT registration uploaded", docFile: "vat-saffron.pdf" },
  { id: "12", name: "Baltic Sun Tours", location: "Riga, Latvia", verificationRoute: "VAT · LV-405 118", routeType: "VAT number", routeNumber: "LV-405 118", contactName: "Elina Ozola", contactEmail: "elina@balticsun.lv", submitted: "9 Jul 2026", submittedOn: "9 July 2026", agents: 3, status: "Active", docTitle: "VAT registration uploaded", docFile: "vat-baltic.pdf" },
  { id: "13", name: "Midway Holidays", location: "Nairobi, Kenya", verificationRoute: "Trade licence", routeType: "Trade licence", routeNumber: "KE-8821 03", contactName: "Peter Mwangi", contactEmail: "peter@midwayholidays.ke", submitted: "30 Jun 2026", submittedOn: "30 June 2026", agents: 5, status: "Active", docTitle: "Trade licence uploaded", docFile: "licence-midway.pdf" },
  { id: "14", name: "Red Dune Travel", location: "Muscat, Oman", verificationRoute: "Trade licence", routeType: "Trade licence", routeNumber: "OM-110 552", contactName: "Salim Al Harthy", contactEmail: "salim@reddune.om", submitted: "14 Oct 2026", submittedOn: "14 October 2026", agents: 1, status: "Rejected", docTitle: "Trade licence uploaded", docFile: "licence-red-dune.pdf" },
  { id: "15", name: "Northstar Tours", location: "Reykjavik, Iceland", verificationRoute: "VAT · IS-554 009", routeType: "VAT number", routeNumber: "IS-554 009", contactName: "Sigrun Olafsdottir", contactEmail: "sigrun@northstar.is", submitted: "2 Oct 2026", submittedOn: "2 October 2026", agents: 2, status: "Rejected", docTitle: "VAT registration uploaded", docFile: "vat-northstar.pdf" },
];

function countryOf(location: string) {
  return location.split(", ").pop() ?? location;
}

export const agencies: Agency[] = seeds.map(({ legalSuffix, docTitle, docFile, ...s }) => ({
  ...s,
  legalName: legalSuffix === "" ? s.name : `${s.name} ${legalSuffix ?? ""}`.trim(),
  country: countryOf(s.location),
  document: { title: docTitle, file: docFile, size: "PDF · 1.2 MB" },
}));

export function getAgency(id: string) {
  return agencies.find((a) => a.id === id);
}

export function agencyBucket(a: Pick<Agency, "status" | "showInPendingView">): AgencyBucket {
  if (a.status === "Needs review" || a.status === "Document unclear" || a.showInPendingView) return "pending";
  if (a.status === "Active") return "active";
  return "rejected";
}

export const agencyTabs = [
  { key: "pending", label: "Awaiting verification", count: 12 },
  { key: "active", label: "Active", count: 1196 },
  { key: "rejected", label: "Rejected", count: 32 },
] as const;

export type AutomatedCheck = { title: string; detail: string; ok: boolean };

export function agencyChecks(a: Agency): AutomatedCheck[] {
  const fail = a.failedCheck;
  return [
    { title: `${a.routeType.replace(" number", "")} number format`, detail: "Valid checksum", ok: true },
    {
      title: "Name matches certificate",
      detail: fail === "Name matches certificate" ? "Document is blurry, name unreadable" : "Exact match",
      ok: fail !== "Name matches certificate",
    },
    { title: "Not already registered", detail: "No duplicate found", ok: true },
    { title: "Country sanctions list", detail: "Clear", ok: true },
  ];
}
