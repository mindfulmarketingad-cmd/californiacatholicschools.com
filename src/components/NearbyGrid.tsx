"use client";

import Link from "next/link";
import { Tile } from "./Tile";
import { carouselPhoto } from "@/lib/photo";

export type NearbyCard = { slug: string; name: string; city: string; photo: string; grades: string; miles: number };

/** Nearby schools as photo cards, closest first. */
export function NearbyGrid({ items }: { items: NearbyCard[] }) {
  return (
    <ul className="near-grid">
      {items.map((s) => (
        <li key={s.slug} className="nc-card">
          <Link href={`/listings/${s.slug}`} className="nc-link">
            <span className="nc-thumb">
              <Tile />
              {s.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={carouselPhoto(s.photo).src}
                  srcSet={carouselPhoto(s.photo).srcSet || undefined}
                  sizes="272px"
                  width={272}
                  height={128}
                  alt={`${s.name} in ${s.city}`}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={(e) => (e.currentTarget.style.display = "none")}
                />
              ) : null}
            </span>
            <span className="nc-body">
              <span className="nc-name">{s.name}</span>
              <span className="nc-place">
                {s.city} · {s.miles < 0.1 ? "under 0.1" : s.miles.toFixed(1)} mi
              </span>
              {s.grades ? (
                <span className="nc-meta">
                  <span className="pill grade">Grades {s.grades}</span>
                </span>
              ) : null}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
