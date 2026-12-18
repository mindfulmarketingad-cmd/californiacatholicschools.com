import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Terms of Use | CaliforniaCatholicSchools.org", description: "Terms of use for CaliforniaCatholicSchools.org.", path: "/terms" });

export default function Terms() {
  return (
    <div className="wrap prose" style={{ padding: "30px 24px" }}>
      <h1>Terms of use</h1>
      <p>School information on this site comes from public sources and may change. Confirm grades, tuition, hours and admission details directly with each school before you decide.</p>
      <p>This site is an independent directory and is not affiliated with any diocese, parish or school. School names and photos belong to their owners.</p>
      <p>Links marked as sponsored or affiliate may earn us a commission at no extra cost to you.</p>
    </div>
  );
}
