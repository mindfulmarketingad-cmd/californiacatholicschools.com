import { directionsUrl } from "@/components/SchoolResult";
import { listingMapEmbedSrc, listingMapLabel, listingMapTarget } from "@/lib/listing-map";
import type { School } from "@/lib/types";

/** Small listing map. Skipped when the school has neither coordinates nor an address. */
export function ListingMinimap({ school }: { school: School }) {
  const target = listingMapTarget(school);
  if (!target) return null;
  const label = listingMapLabel(school.name, school.city);
  return (
    <div className="listing-map">
      <iframe
        className="venue-map"
        title={label}
        aria-label={label}
        src={listingMapEmbedSrc(target.query)}
        width={360}
        height={220}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
      <div className="listing-map-meta">
        {school.address ? <p>{school.address}</p> : null}
        <a className="btn" href={directionsUrl(school)} target="_blank" rel="noopener">
          Get directions
        </a>
      </div>
    </div>
  );
}
