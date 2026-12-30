import Link from "next/link";
import { AFFILIATE_DISCLOSURE } from "@/lib/affiliate";

export function AffiliateDisclosure() {
  return (
    <p className="affiliate-note">
      {AFFILIATE_DISCLOSURE}{" "}
      <Link href="/affiliate-disclosure">Read the full affiliate disclosure</Link>.
    </p>
  );
}
