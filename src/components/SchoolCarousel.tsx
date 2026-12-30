"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Tile } from "./Tile";
import { LOCATION_EVENT, LOCATION_KEY } from "./SchoolSearch";
import { openNow } from "@/lib/hours";
import { carouselPhoto } from "@/lib/photo";
import { haversineMiles } from "@/lib/text";

export type CarouselSchool = {
  slug: string;
  name: string;
  city: string;
  rating: number | null;
  reviews: number | null;
  photo: string;
  grades: string;
  hours: Record<string, string>;
  lat: number | null;
  lng: number | null;
};

function stored(): { lat: number; lng: number } | null {
  try {
    const v = JSON.parse(window.localStorage.getItem(LOCATION_KEY) || "null") as { lat: number; lng: number; at: number } | null;
    if (!v || Date.now() - v.at > 30 * 864e5) return null;
    return { lat: v.lat, lng: v.lng };
  } catch {
    return null;
  }
}

export function SchoolCarousel({
  schools,
  heading,
  nearHeading = "Catholic schools near you",
  allHref,
  useLocation = true,
  priorityFirst = false,
}: {
  schools: CarouselSchool[];
  heading: string;
  nearHeading?: string;
  allHref?: string;
  useLocation?: boolean;
  priorityFirst?: boolean;
}) {
  const [list, setList] = useState<(CarouselSchool & { miles: number | null })[]>(schools.slice(0, 16).map((s) => ({ ...s, miles: null })));
  const [title, setTitle] = useState(heading);
  const [now, setNow] = useState<Date | null>(null);
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const sort = useCallback(() => {
    const loc = useLocation ? stored() : null;
    if (!loc) return;
    const ranked = schools
      .filter((s) => s.lat != null && s.lng != null)
      .map((s) => ({ ...s, miles: haversineMiles(loc.lat, loc.lng, s.lat as number, s.lng as number) }))
      .sort((a, b) => a.miles - b.miles)
      .slice(0, 16);
    if (ranked.length) {
      setList(ranked);
      setTitle(nearHeading);
    }
  }, [schools, useLocation, nearHeading]);

  useEffect(() => {
    setNow(new Date());
    sort();
    window.addEventListener(LOCATION_EVENT, sort);
    return () => window.removeEventListener(LOCATION_EVENT, sort);
  }, [sort]);

  const updateEdges = useCallback(() => {
    const el = track.current;
    if (el) setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  }, []);
  useEffect(updateEdges, [list, updateEdges]);

  if (!schools.length) return null;
  const scroll = (dir: 1 | -1) => track.current?.scrollBy({ left: dir * Math.max((track.current?.clientWidth || 300) * 0.85, 240), behavior: "smooth" });

  return (
    <section className="nc" aria-label={title}>
      <div className="nc-head">
        <h2>{title}</h2>
        <div className="nc-arrows">
          {allHref ? <a href={allHref}>See all</a> : null}
          <button type="button" onClick={() => scroll(-1)} disabled={edges.start} aria-label="Scroll left">
            ‹
          </button>
          <button type="button" onClick={() => scroll(1)} disabled={edges.end} aria-label="Scroll right">
            ›
          </button>
        </div>
      </div>
      <ul className="nc-track" ref={track} onScroll={updateEdges}>
        {list.map((s, i) => {
          const open = now ? openNow(s.hours, now) : null;
          const photo = s.photo ? carouselPhoto(s.photo) : null;
          const priority = priorityFirst && i === 0;
          return (
            <li key={s.slug} className="nc-card">
              <Link href={`/listings/${s.slug}`} className="nc-link">
                <span className="nc-thumb">
                  <Tile />
                  {photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={photo.src}
                      srcSet={photo.srcSet || undefined}
                      sizes={photo.sizes}
                      width={photo.width}
                      height={photo.height}
                      alt=""
                      loading={priority ? "eager" : "lazy"}
                      fetchPriority={priority ? "high" : "auto"}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={(e) => (e.currentTarget.style.display = "none")}
                    />
                  ) : null}
                </span>
                <span className="nc-body">
                  <span className="nc-name">{s.name}</span>
                  <span className="nc-place">
                    {s.city}
                    {s.miles != null ? ` · ${s.miles < 0.1 ? "under 0.1" : s.miles.toFixed(1)} mi` : ""}
                  </span>
                  <span className="nc-meta">
                    {s.rating != null && s.reviews ? (
                      <span className="stars">
                        ★ {s.rating.toFixed(1)} <em>({s.reviews.toLocaleString("en-US")})</em>
                      </span>
                    ) : null}
                    {s.grades ? <span className="pill grade">Grades {s.grades}</span> : null}
                    {open != null ? <span className={open ? "pill open" : "pill closed"}>{open ? "Open now" : "Closed now"}</span> : null}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
