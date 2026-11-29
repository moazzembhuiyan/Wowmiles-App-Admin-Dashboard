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
  cover?: string;
};

export const courseCategories = ["Airline product", "Cruise", "Hotel brand", "Destination", "Attractions", "Car rental"];
export const coursePartners = ["Emirates", "MSC Cruises", "Anantara Hotels", "Beverly Group", "CiaoPass", "Sixt Rent a Car"];

export type Lesson = { id: string; title: string; kind: "Video" | "Slides" | "Webinar recording" | "Article" | "Document" | "Audio"; minutes: number };

export type Question = { id: string; text: string; options: string[]; correct: number; explanation: string };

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

export type AcademyCounts = { courses: number; learners: number; certificates: number };

export type CourseDetail = { course: Course; lessons: Lesson[]; questions: Question[]; quizId: string | null; moduleId: string | null; passMark: number; attempts: number };
