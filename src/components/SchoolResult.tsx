import Link from "next/link";
import { CompareToggle } from "./CompareToggle";
import { DirectionsLink } from "./DirectionsLink";
import { Tile } from "./Tile";
import { LEVEL_LABEL, gradesLabel } from "@/lib/grades";
import { thumbPhoto } from "@/lib/photo";
import { formatPhone } from "@/lib/text";
import type { School } from "@/lib/types";

export function SchoolResult({ school, rank, miles, showRank = false }: { school: School; rank?: number; miles?: number | null; showRank?: boolean }) {
  const cls = showRank && rank === 1 ? "result rank-1" : showRank && rank === 2 ? "result rank-2" : "result";
  const photo = school.photo ? thumbPhoto(school.photo) : null;
  return (
    <li
      className={cls}
      data-levels={school.levels.join(" ")}
      data-students={school.students ?? ""}
      data-name={school.name}
      data-lat={school.latitude ?? ""}
      data-lng={school.longitude ?? ""}
      data-hours={Object.keys(school.hours || {}).length ? JSON.stringify(school.hours) : ""}
      data-rank={rank ?? ""}
    >
      <div className="thumb">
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
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
          />
        ) : null}
      </div>
      <div>
        {showRank && rank && rank <= 2 ? <span className={`rank-badge r${rank}`}>{rank === 1 ? "#1 Most reviewed" : "#2 Runner-up"}</span> : null}
        <h3>
          {showRank && rank ? `${rank}. ` : ""}
          <Link href={`/listings/${school.slug}`}>{school.name}</Link>
        </h3>
        <p className="line">
          {school.street ? `${school.street}, ` : ""}
          {school.city}
          {miles != null ? ` · ${miles < 0.1 ? "under 0.1" : miles.toFixed(1)} mi` : ""}
        </p>
        <div className="tags">
          {school.rating != null && school.reviews ? (
            <span className="stars">
              ★ {school.rating.toFixed(1)} <em>({school.reviews.toLocaleString("en-US")} Google reviews)</em>
            </span>
          ) : null}
          {school.grades ? <span className="pill grade">Grades {gradesLabel(school.grades)}</span> : null}
          {school.students != null ? <span className="pill grade">{school.students.toLocaleString("en-US")} students</span> : null}
          {school.levels.slice(0, 3).map((level) => (
            <span key={level} className="pill level">
              {LEVEL_LABEL[level]}
            </span>
          ))}
        </div>
        <div className="acts">
          <Link className="btn primary" href={`/listings/${school.slug}`}>
            Details
          </Link>
          {school.website ? (
            <a className="btn" href={school.website} target="_blank" rel="noopener nofollow">
              Website
            </a>
          ) : null}
          {school.phone ? (
            <a className="btn" href={`tel:${school.phone.replace(/[^\d+]/g, "")}`}>
              Call {formatPhone(school.phone)}
            </a>
          ) : null}
          <DirectionsLink school={school} />
          <CompareToggle slug={school.slug} name={school.name} />
        </div>
      </div>
    </li>
  );
}
