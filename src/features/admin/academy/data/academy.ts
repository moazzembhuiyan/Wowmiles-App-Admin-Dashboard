export type CourseStatus = "Published" | "Draft" | "Archived";

export type Course = {
  id: string;
  title: string;
  partner: string;
  category: string;
  description: string;
  lessons: number;
  completions: number | null;
  miles: number;
  status: CourseStatus;
  minutes: number;
};

export const courses: Course[] = [
  { id: "emirates-cabin", title: "Emirates cabin product", partner: "Emirates", category: "Airline product", description: "Cabin classes, seat maps and the service agents can promise on board.", lessons: 6, completions: 284, miles: 300, status: "Published", minutes: 45 },
  { id: "msc-fleet", title: "MSC fleet essentials", partner: "MSC Cruises", category: "Cruise", description: "Ships, cabin categories and onboard experiences across the MSC fleet.", lessons: 4, completions: 196, miles: 250, status: "Published", minutes: 30 },
  { id: "anantara-brand", title: "Anantara brand basics", partner: "Anantara Hotels", category: "Hotel brand", description: "What sets Anantara resorts apart and who they suit best.", lessons: 5, completions: 142, miles: 200, status: "Published", minutes: 35 },
  { id: "selling-maldives", title: "Selling the Maldives", partner: "Beverly Group", category: "Destination", description: "Atolls, resorts and seasons: how to match clients to the right island.", lessons: 8, completions: null, miles: 400, status: "Draft", minutes: 60 },
  { id: "ciaopass", title: "CiaoPass city pass", partner: "CiaoPass", category: "Attractions", description: "How the city pass works and how to sell it alongside hotel bookings.", lessons: 3, completions: 88, miles: 150, status: "Published", minutes: 20 },
  { id: "sixt-rental", title: "Sixt rental essentials", partner: "Sixt Rent a Car", category: "Car rental", description: "Vehicle classes, insurance options and pick-up rules.", lessons: 3, completions: 61, miles: 150, status: "Archived", minutes: 20 },
  { id: "etihad-premium", title: "Etihad premium cabins", partner: "Emirates", category: "Airline product", description: "Premium cabin differences and upsell opportunities.", lessons: 5, completions: 73, miles: 250, status: "Published", minutes: 40 },
  { id: "dubai-stopovers", title: "Dubai stopover packages", partner: "Beverly Group", category: "Destination", description: "Building stopover itineraries that earn extra margin.", lessons: 4, completions: 54, miles: 200, status: "Published", minutes: 30 },
  { id: "kuoni-safari", title: "Safari selling guide", partner: "Beverly Group", category: "Destination", description: "East African safari seasons, lodges and pricing.", lessons: 7, completions: null, miles: 350, status: "Draft", minutes: 55 },
  { id: "msc-shore", title: "MSC shore excursions", partner: "MSC Cruises", category: "Cruise", description: "Selecting shore excursions that match guest profiles.", lessons: 3, completions: 39, miles: 150, status: "Published", minutes: 20 },
  { id: "anantara-spa", title: "Anantara wellness retreats", partner: "Anantara Hotels", category: "Hotel brand", description: "Spa and wellness programmes across the Anantara portfolio.", lessons: 4, completions: 28, miles: 200, status: "Published", minutes: 30 },
  { id: "ciaopass-rome", title: "Rome with CiaoPass", partner: "CiaoPass", category: "Attractions", description: "Three-day Rome plan built around the city pass.", lessons: 2, completions: null, miles: 100, status: "Draft", minutes: 15 },
  { id: "sixt-ev", title: "Electric rentals with Sixt", partner: "Sixt Rent a Car", category: "Car rental", description: "Charging, range and which clients should choose EVs.", lessons: 3, completions: 17, miles: 150, status: "Published", minutes: 20 },
  { id: "emirates-skywards", title: "Skywards for agents", partner: "Emirates", category: "Airline product", description: "Loyalty tiers and how agents can advise on earning.", lessons: 4, completions: 120, miles: 250, status: "Archived", minutes: 30 },
];

export const courseCategories = ["Airline product", "Cruise", "Hotel brand", "Destination", "Attractions", "Car rental"];
export const coursePartners = ["Emirates", "MSC Cruises", "Anantara Hotels", "Beverly Group", "CiaoPass", "Sixt Rent a Car"];

export type Lesson = { id: string; title: string; kind: "Video" | "Slides" | "Webinar recording"; minutes: number };

const emiratesLessons: Lesson[] = [
  { id: "l1", title: "Cabin classes at a glance", kind: "Video", minutes: 6 },
  { id: "l2", title: "Economy and premium economy", kind: "Video", minutes: 8 },
  { id: "l3", title: "Business class seat map", kind: "Slides", minutes: 5 },
  { id: "l4", title: "First class and the onboard lounge", kind: "Video", minutes: 9 },
  { id: "l5", title: "Baggage and seat selection rules", kind: "Slides", minutes: 7 },
  { id: "l6", title: "Selling the upgrade", kind: "Webinar recording", minutes: 10 },
];

export function lessonsFor(course: Course): Lesson[] {
  if (course.id === "emirates-cabin") return emiratesLessons;
  return Array.from({ length: course.lessons }, (_, i) => ({
    id: `l${i + 1}`,
    title: `Lesson ${i + 1}`,
    kind: i % 3 === 1 ? ("Slides" as const) : ("Video" as const),
    minutes: Math.max(4, Math.round(course.minutes / Math.max(course.lessons, 1))),
  }));
}

export type Question = { id: string; text: string; options: string[]; correct: number; explanation: string };

const emiratesQuestions: Question[] = [
  { id: "q1", text: "How many cabin classes does Emirates offer on the A380?", options: ["Two", "Three", "Four", "Five"], correct: 2, explanation: "The A380 has First, Business, Premium Economy and Economy." },
  { id: "q2", text: "Which cabin has the onboard lounge?", options: ["Economy", "First and Business", "Premium Economy"], correct: 1, explanation: "The onboard lounge is for First and Business passengers." },
  { id: "q3", text: "What is the standard baggage allowance in Economy Flex?", options: ["20kg", "30kg", "35kg", "40kg"], correct: 2, explanation: "Economy Flex carries 35kg. Economy Saver carries 25kg." },
  { id: "q4", text: "When can an agent pre-select seats at no charge?", options: ["Never", "Economy and above", "Business and above", "Premium Economy only"], correct: 2, explanation: "Seat selection is free in Business and First." },
  { id: "q5", text: "Which fare allows a free date change?", options: ["Saver", "Flex", "Flex Plus"], correct: 2, explanation: "Only Flex Plus allows a free date change." },
];

export function questionsFor(course: Course): Question[] {
  if (course.id === "emirates-cabin") return emiratesQuestions;
  return [];
}

export type MilesTone = "warning" | "error" | "success";

export type Learner = {
  id: string;
  name: string;
  agency: string;
  courseId: string;
  course: string;
  progress: string;
  quiz: string;
  miles: number;
  tone: MilesTone;
};

export const learners: Learner[] = [
  { id: "u1", name: "Prosenjit Banik", agency: "Gulf Horizon Travel", courseId: "emirates-cabin", course: "Emirates cabin product", progress: "6 of 6", quiz: "92%", miles: 300, tone: "warning" },
  { id: "u2", name: "Mariam Al Fahim", agency: "Pearl Voyages", courseId: "msc-fleet", course: "MSC fleet essentials", progress: "4 of 4", quiz: "88%", miles: 250, tone: "warning" },
  { id: "u3", name: "Thomas Keller", agency: "Nordic Voyages AS", courseId: "anantara-brand", course: "Anantara brand basics", progress: "3 of 5", quiz: "Not taken", miles: 0, tone: "warning" },
  { id: "u4", name: "Sofia Marchetti", agency: "Levant Travel Co.", courseId: "emirates-cabin", course: "Emirates cabin product", progress: "6 of 6", quiz: "64%", miles: 0, tone: "error" },
  { id: "u5", name: "Daniel Okafor", agency: "Beverly Travel Ltd.", courseId: "ciaopass", course: "CiaoPass city pass", progress: "1 of 3", quiz: "Not taken", miles: 0, tone: "success" },
  { id: "u6", name: "Leila Haddad", agency: "Gulf Horizon Travel", courseId: "msc-fleet", course: "MSC fleet essentials", progress: "4 of 4", quiz: "96%", miles: 250, tone: "success" },
  { id: "u7", name: "Rafiq Ahmed", agency: "Skyline Tours Dhaka", courseId: "emirates-cabin", course: "Emirates cabin product", progress: "5 of 6", quiz: "Not taken", miles: 0, tone: "warning" },
  { id: "u8", name: "Ingrid Nordmann", agency: "Nordic Voyages AS", courseId: "anantara-brand", course: "Anantara brand basics", progress: "5 of 5", quiz: "100%", miles: 200, tone: "success" },
  { id: "u9", name: "Yusuf Demir", agency: "Bosphorus Travel", courseId: "msc-fleet", course: "MSC fleet essentials", progress: "2 of 4", quiz: "Not taken", miles: 0, tone: "warning" },
  { id: "u10", name: "Chloe Martin", agency: "Riviera Voyages", courseId: "ciaopass", course: "CiaoPass city pass", progress: "3 of 3", quiz: "90%", miles: 150, tone: "success" },
  { id: "u11", name: "Hasan Chowdhury", agency: "Skyline Tours Dhaka", courseId: "emirates-cabin", course: "Emirates cabin product", progress: "6 of 6", quiz: "56%", miles: 0, tone: "error" },
  { id: "u12", name: "Elena Petrova", agency: "Baltic Journeys", courseId: "anantara-brand", course: "Anantara brand basics", progress: "4 of 5", quiz: "Not taken", miles: 0, tone: "warning" },
  { id: "u13", name: "Omar Sheikh", agency: "Pearl Voyages", courseId: "emirates-cabin", course: "Emirates cabin product", progress: "6 of 6", quiz: "84%", miles: 300, tone: "success" },
  { id: "u14", name: "Anna Lindqvist", agency: "Nordic Voyages AS", courseId: "msc-fleet", course: "MSC fleet essentials", progress: "1 of 4", quiz: "Not taken", miles: 0, tone: "warning" },
];

export type CertStatus = "Active" | "Manual" | "Draft";

export type Certificate = {
  id: string;
  name: string;
  expiry: string;
  courseId: string | null;
  course: string;
  issued: number;
  badge: string;
  status: CertStatus;
};

export const certificates: Certificate[] = [
  { id: "c1", name: "Emirates Cabin Specialist", expiry: "Expires after 24 months", courseId: "emirates-cabin", course: "Emirates cabin product", issued: 284, badge: "Specialist", status: "Active" },
  { id: "c2", name: "MSC Fleet Specialist", expiry: "Expires after 24 months", courseId: "msc-fleet", course: "MSC fleet essentials", issued: 196, badge: "Specialist", status: "Active" },
  { id: "c3", name: "Anantara Brand Expert", expiry: "Does not expire", courseId: "anantara-brand", course: "Anantara brand basics", issued: 142, badge: "Expert", status: "Active" },
  { id: "c4", name: "Global Brand Ambassador", expiry: "Awarded by an admin, not earned", courseId: null, course: "No course", issued: 12, badge: "Ambassador", status: "Manual" },
  { id: "c5", name: "CiaoPass Partner", expiry: "Expires after 12 months", courseId: "ciaopass", course: "CiaoPass city pass", issued: 88, badge: "Partner", status: "Active" },
  { id: "c6", name: "Maldives Specialist", expiry: "Not published yet", courseId: "selling-maldives", course: "Selling the Maldives", issued: 0, badge: "Specialist", status: "Draft" },
];
