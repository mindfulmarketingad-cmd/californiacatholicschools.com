import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Comparer } from "@/components/Comparer";
import { GuideSummary } from "@/components/Guide";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Compare California Catholic Schools Side by Side | CaliforniaCatholicSchools.org",
  description: "Compare up to three California Catholic schools side by side: grades, enrollment, Google rating, reviews and distance.",
  path: "/compare",
  // A tool page that only fills in once schools are picked; kept out of search results.
  noindex: true,
});

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const p = await searchParams;
  const initial = (p.s || "")
    .split(",")
    .map((x) => x.trim())
    .filter((x) => /^[a-z0-9-]+$/.test(x))
    .slice(0, 3);
  return (
    <>
      <Breadcrumbs items={[{ href: "/compare", label: "Compare schools" }]} />
      <div className="wrap">
        <div className="hero">
          <h1>Compare Catholic schools</h1>
          <p>Put up to three schools next to each other. Add schools here, or press “+ Compare” on any school in search results, city pages or school pages.</p>
        </div>
        <Comparer initial={initial} title="Your comparison" />
        <GuideSummary />
      </div>
    </>
  );
}
