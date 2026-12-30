import { AFFILIATE_REL, amazonSearchUrl } from "@/lib/affiliate";

export function ProductCard({ title, lookFor, query }: { title: string; lookFor: string; query: string }) {
  return (
    <aside className="product-card">
      <h3>{title}</h3>
      <p>{lookFor}</p>
      <a className="btn yellow" href={amazonSearchUrl(query)} target="_blank" rel={AFFILIATE_REL}>
        Check price on Amazon
      </a>
    </aside>
  );
}
