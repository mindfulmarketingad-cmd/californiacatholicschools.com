import Link from "next/link";
import { SchoolSearch } from "@/components/SchoolSearch";

export default function NotFound() {
  return (
    <section className="ghome-screen compact">
      <div className="ghome-mid">
        <SchoolSearch mode="home" heading="We couldn't find that page" placeholder="Search a school, city or ZIP" />
        <p className="ghome-stat">
          <Link href="/cities">Browse by city</Link> · <Link href="/listings">All listings</Link>
        </p>
      </div>
    </section>
  );
}
