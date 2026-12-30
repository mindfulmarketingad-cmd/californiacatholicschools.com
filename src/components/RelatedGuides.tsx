import Link from "next/link";
import { GUIDE_INDEX } from "@/content/guides";

export function RelatedGuides({ heading = "Guides for Catholic school families", exclude }: { heading?: string; exclude?: string }) {
  const guides = GUIDE_INDEX.filter((guide) => guide.href !== exclude);
  return (
    <section className="section related-guides" aria-labelledby="related-guides-h">
      <h2 id="related-guides-h">{heading}</h2>
      <p className="lede">Practical pages for choosing a school, shopping the uniform and supply lists, and preparing for admissions.</p>
      <ul className="grid-cards">
        {guides.map((guide) => (
          <li key={guide.href}>
            <Link className="card link" href={guide.href}>
              <p className="kicker">{guide.kicker}</p>
              <h3>{guide.title}</h3>
              <p>{guide.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
