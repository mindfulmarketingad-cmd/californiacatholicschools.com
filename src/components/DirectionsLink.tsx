import { directionsAddress, directionsCoords, googleDirectionsUrl, type DirectionsSchool } from "@/lib/directions";

/** Directions button. Default href is Google Maps; a deferred script rewrites it on iOS. */
export function DirectionsLink({
  school,
  className = "btn",
  children = "Directions",
}: {
  school: DirectionsSchool;
  className?: string;
  children?: React.ReactNode;
}) {
  const coords = directionsCoords(school);
  const address = directionsAddress(school);
  return (
    <a
      className={className}
      href={googleDirectionsUrl(school)}
      target="_blank"
      rel="noopener"
      data-directions=""
      data-lat={coords ? String(coords.lat) : ""}
      data-lng={coords ? String(coords.lng) : ""}
      data-address={address}
      data-name={school.name}
    >
      {children}
    </a>
  );
}
