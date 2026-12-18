import type { CarouselSchool } from "@/components/SchoolCarousel";
import { gradesLabel } from "./grades";
import type { School } from "./types";

export function toCarousel(s: School): CarouselSchool {
  return {
    slug: s.slug,
    name: s.name,
    city: s.city,
    rating: s.rating,
    reviews: s.reviews,
    photo: s.photo,
    grades: gradesLabel(s.grades),
    hours: s.hours,
    lat: s.latitude,
    lng: s.longitude,
  };
}
