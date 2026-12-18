import Link from "next/link";
import { GUIDE_STEPS } from "@/content/guide";

export function GuideSummary({ heading = "How to choose a Catholic school" }: { heading?: string }) {
  return (
    <section className="section guide" id="guide" aria-labelledby="guide-h">
      <h2 id="guide-h">{heading}</h2>
      <p className="lede">Eight steps that make the decision easier. The full guide has the questions to ask on every tour.</p>
      <ol className="guide-steps">
        {GUIDE_STEPS.map((step) => (
          <li key={step.title}>
            <h3>{step.title}</h3>
            <p>{step.body}</p>
          </li>
        ))}
      </ol>
      <p style={{ marginTop: 16 }}>
        <Link className="btn primary" href="/guides/how-to-choose-a-catholic-school">
          Read the full guide
        </Link>
      </p>
    </section>
  );
}
