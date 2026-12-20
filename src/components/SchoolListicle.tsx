import Link from "next/link";
import { CompareToggle } from "./CompareToggle";
import { SchoolPhoto } from "./SchoolPhoto";
import { directionsUrl } from "./SchoolResult";
import { Tile } from "./Tile";
import { dioceseFor } from "@/lib/dioceses";
import { LEVEL_LABEL, gradesLabel } from "@/lib/grades";
import { schoolHighlight } from "@/lib/summary";
import { formatPhone } from "@/lib/text";
import type { School } from "@/lib/types";

function websiteLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
  }
}

export function SchoolListicle({
  school,
  rank,
  showRankNote = false,
}: {
  school: School;
  rank: number;
  showRankNote?: boolean;
}) {
  const diocese = dioceseFor(school.county);
  const tel = school.phone.replace(/[^\d+]/g, "");
  const cls = showRankNote && rank === 1 ? "listicle-card rank-1" : showRankNote && rank === 2 ? "listicle-card rank-2" : "listicle-card";
  return (
    <li
      className={cls}
      id={`school-${school.slug}`}
      data-levels={school.levels.join(" ")}
      data-students={school.students ?? ""}
      data-name={school.name}
      data-lat={school.latitude ?? ""}
      data-lng={school.longitude ?? ""}
      data-hours={Object.keys(school.hours || {}).length ? JSON.stringify(school.hours) : ""}
      data-rank={rank}
    >
      <div className="listicle-num" aria-hidden="true">
        {rank}
      </div>
      <div className="listicle-media">
        <div className="thumb">
          <Tile />
          {school.photo ? <SchoolPhoto src={school.photo} /> : null}
        </div>
      </div>
      <div className="listicle-body">
        {showRankNote && rank <= 2 ? <span className={`rank-badge r${rank}`}>{rank === 1 ? "#1 Most reviewed" : "#2 Runner-up"}</span> : null}
        <h3>
          <span className="sr-only">{rank}. </span>
          <Link href={`/listings/${school.slug}`}>{school.name}</Link>
        </h3>
        <p className="line">
          {school.street ? `${school.street}, ` : ""}
          {school.city}
        </p>
        <p className="listicle-highlight">{schoolHighlight(school)}</p>
        <dl className="quick-facts">
          <div>
            <dt>Grades</dt>
            <dd>{school.grades ? gradesLabel(school.grades) : "Ask the school"}</dd>
          </div>
          <div>
            <dt>Diocese</dt>
            <dd>{diocese || "Ask the school"}</dd>
          </div>
          <div>
            <dt>Address</dt>
            <dd>{school.address || `${school.street}, ${school.city}, CA`}</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>
              {school.phone ? (
                <a href={`tel:${tel}`}>{formatPhone(school.phone)}</a>
              ) : (
                "Not listed"
              )}
            </dd>
          </div>
          <div>
            <dt>Website</dt>
            <dd>
              {school.website ? (
                <a href={school.website} target="_blank" rel="noopener nofollow">
                  {websiteLabel(school.website)}
                </a>
              ) : (
                "Not listed"
              )}
            </dd>
          </div>
          {school.students != null ? (
            <div>
              <dt>Students</dt>
              <dd>{school.students.toLocaleString("en-US")}</dd>
            </div>
          ) : null}
        </dl>
        <div className="tags">
          {school.rating != null && school.reviews ? (
            <span className="stars">
              ★ {school.rating.toFixed(1)} <em>({school.reviews.toLocaleString("en-US")} Google reviews)</em>
            </span>
          ) : null}
          {school.levels.slice(0, 3).map((level) => (
            <span key={level} className="pill level">
              {LEVEL_LABEL[level]}
            </span>
          ))}
        </div>
        <div className="acts">
          <Link className="btn primary" href={`/listings/${school.slug}`}>
            School details
          </Link>
          {school.website ? (
            <a className="btn" href={school.website} target="_blank" rel="noopener nofollow">
              Website
            </a>
          ) : null}
          {school.phone ? (
            <a className="btn" href={`tel:${tel}`}>
              Call {formatPhone(school.phone)}
            </a>
          ) : null}
          <a className="btn" href={directionsUrl(school)} target="_blank" rel="noopener">
            Directions
          </a>
          <CompareToggle slug={school.slug} name={school.name} />
        </div>
      </div>
    </li>
  );
}
