export type GradeLevel = "preschool" | "elementary" | "middle" | "high";

export type School = {
  id: string;
  slug: string;
  name: string;
  address: string;
  street: string;
  city: string;
  citySlug: string;
  county: string;
  zip: string;
  phone: string;
  website: string;
  latitude: number | null;
  longitude: number | null;
  rating: number | null;
  reviews: number | null;
  hours: Record<string, string>;
  photo: string;
  category: string;
  about: string;
  businessStatus: string;
  /** From the federal private school survey (NCES), when matched. */
  grades: string;
  levels: GradeLevel[];
  students: number | null;
  ncesId: string;
  coed: string;
};

export type DataMeta = { importedAt: string | null; source: string | null; count: number };
