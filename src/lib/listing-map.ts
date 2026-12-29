import type { School } from "./types";

export type ListingMapTarget =
  | { kind: "coords"; lat: number; lng: number; query: string }
  | { kind: "address"; query: string };

function finiteCoord(value: number | null | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

/** Real listing address only. Never fills in a city or ZIP centroid. */
export function listingAddress(school: Pick<School, "address" | "street" | "city" | "zip">): string {
  const full = school.address?.trim();
  if (full) return full;
  return [school.street, school.city, school.zip ? `CA ${school.zip}` : school.city ? "CA" : ""]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(", ");
}

/**
 * Map target from the listing's own coordinates, or its real address when
 * coordinates are missing. Returns null when neither is available.
 */
export function listingMapTarget(school: Pick<School, "latitude" | "longitude" | "address" | "street" | "city" | "zip">): ListingMapTarget | null {
  if (finiteCoord(school.latitude) && finiteCoord(school.longitude)) {
    return { kind: "coords", lat: school.latitude, lng: school.longitude, query: `${school.latitude},${school.longitude}` };
  }
  const address = listingAddress(school);
  if (address) return { kind: "address", query: address };
  return null;
}

export function listingMapLabel(name: string, city: string): string {
  return `Map of ${name} in ${city}, CA`;
}

/** Keyless Google Maps embed URL. Callers must pass a real coordinate pair or address. */
export function listingMapEmbedSrc(query: string): string {
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`;
}
