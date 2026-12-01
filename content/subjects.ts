export const subjectCodes = [
  "CS0037",
  "CS0039",
  "CS0081",
  "GED0065",
  "GED0049",
  "GED0047",
] as const;

export type SubjectCode = (typeof subjectCodes)[number];
export type AtmosphereId =
  | "placeholder"
  | "sky-branches"
  | "dusk-masts"
  | "bagumbayan-dawn"
  | "ink-eaves"
  | "blue-light";

export type Subject = {
  code: SubjectCode;
  slug: string;
  title: string;
  dek: string;
  atmosphere: AtmosphereId;
  language?: string;
};

export const subjects: Subject[] = [
  {
    code: "CS0037",
    slug: "cs0037",
    title: "Social Issues and Professional Practice",
    dek: "Ethics, stakeholder duties, and the codes that govern computing work.",
    atmosphere: "placeholder",
  },
  {
    code: "CS0039",
    slug: "cs0039",
    title: "CS Project 2",
    dek: "Thesis notes on doomscrolling: process, deliverables, and review.",
    atmosphere: "blue-light",
  },
  {
    code: "CS0081",
    slug: "cs0081",
    title: "Introduction to Cybersecurity and Cybersecurity Essentials",
    dek: "Foundations of protecting systems, data, and people.",
    atmosphere: "dusk-masts",
  },
  {
    code: "GED0065",
    slug: "ged0065",
    title: "Environmental Science",
    dek: "Earth systems, human impact, and environmental change.",
    atmosphere: "sky-branches",
  },
  {
    code: "GED0049",
    slug: "ged0049",
    title: "Life and Works of Rizal",
    dek: "Rizal’s life, writings, and the context that shaped them.",
    atmosphere: "bagumbayan-dawn",
  },
  {
    code: "GED0047",
    slug: "ged0047",
    title: "Foreign Language",
    dek: "Putonghua, pinyin, tones, and the classroom phrases that use them.",
    atmosphere: "ink-eaves",
    language: "Mandarin Chinese",
  },
];

export function getSubjectBySlug(slug: string): Subject | undefined {
  return subjects.find((subject) => subject.slug === slug);
}

export function getSubjectByCode(code: string): Subject | undefined {
  return subjects.find((subject) => subject.code === code);
}
