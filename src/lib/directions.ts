import { listingAddress } from "./listing-map";
import type { School } from "./types";

export type DirectionsSchool = Pick<School, "id" | "name" | "address" | "street" | "city" | "zip" | "latitude" | "longitude">;

function finiteCoord(value: number | null | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

/** Real listing coordinates only. Never fills in a city or ZIP centroid. */
export function directionsCoords(school: Pick<School, "latitude" | "longitude">): { lat: number; lng: number } | null {
  if (finiteCoord(school.latitude) && finiteCoord(school.longitude)) {
    return { lat: school.latitude, lng: school.longitude };
  }
  return null;
}

/** Real listing address used when coordinates are missing. */
export function directionsAddress(school: Pick<School, "address" | "street" | "city" | "zip">): string {
  return listingAddress(school);
}

/**
 * Universal Google Maps directions URL. Works without JavaScript, for crawlers,
 * and opens the Google Maps app on Android.
 */
export function googleDirectionsUrl(school: DirectionsSchool): string {
  const params = new URLSearchParams({ api: "1" });
  const coords = directionsCoords(school);
  if (coords) params.set("destination", `${coords.lat},${coords.lng}`);
  else params.set("destination", directionsAddress(school));
  if (school.id && !school.id.includes(" ") && school.id.startsWith("ChI")) params.set("destination_place_id", school.id);
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

/** Apple Maps directions URL used after the iOS rewrite. */
export function appleDirectionsUrl(school: DirectionsSchool): string {
  const coords = directionsCoords(school);
  const address = directionsAddress(school);
  const daddr = coords ? `${coords.lat},${coords.lng}` : address;
  const params = new URLSearchParams();
  if (daddr) params.set("daddr", daddr);
  if (school.name) params.set("q", school.name);
  return `https://maps.apple.com/?${params.toString()}`;
}
