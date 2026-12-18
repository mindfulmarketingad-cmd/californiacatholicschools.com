import { JsonLd } from "./JsonLd";
import type { FaqItem } from "@/content/faq";

export function Faq({ items, heading = "Catholic school FAQ" }: { items: FaqItem[]; heading?: string }) {
  return (
    <section className="faq section" id="faq" aria-labelledby="faq-h">
      <h2 id="faq-h">{heading}</h2>
      {items.map((item) => (
        <details key={item.q}>
          <summary>{item.q}</summary>
          <div>
            <p style={{ margin: 0 }}>{item.a}</p>
          </div>
        </details>
      ))}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: items.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
        }}
      />
    </section>
  );
}
