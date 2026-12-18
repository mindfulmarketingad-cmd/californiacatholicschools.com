import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Privacy Policy | CaliforniaCatholicSchools.org", description: "Privacy policy for CaliforniaCatholicSchools.org.", path: "/privacy" });

export default function Privacy() {
  return (
    <div className="wrap prose" style={{ padding: "30px 24px" }}>
      <h1>Privacy policy</h1>
      <p>We do not ask you to create an account. If you share your location to find nearby schools, your browser keeps it on your device, and it is only sent to our server as part of that search. Your saved school comparisons stay in your browser.</p>
      <p>We use standard server logs to keep the site running. Links to Amazon are affiliate links: as an Amazon Associate we earn from qualifying purchases, and Amazon may set its own cookies when you visit its site.</p>
      <p>Maps use OpenFreeMap tiles with OpenStreetMap data. School photos may load from Google.</p>
    </div>
  );
}
