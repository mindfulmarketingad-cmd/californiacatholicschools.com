import { pageMetadata } from "@/lib/seo";
import { CONTACT_EMAIL } from "@/lib/inquiry";

export const metadata = pageMetadata({
  title: "Privacy Policy | CaliforniaCatholicSchools.org",
  description: "Privacy policy for CaliforniaCatholicSchools.org, including cookies, advertising, and how to contact us.",
  path: "/privacy",
});

export default function Privacy() {
  return (
    <div className="wrap prose" style={{ padding: "30px 24px" }}>
      <h1>Privacy policy</h1>
      <p>
        We do not ask you to create an account. If you share your location to find nearby schools, your browser keeps it on your device, and it is only
        sent to our server as part of that search. Your saved school comparisons stay in your browser.
      </p>
      <p>
        If you send a partnership inquiry or contact form, we receive the details you submit so we can reply. We use standard server logs to keep the
        site running.
      </p>
      <p>
        Links to Amazon are affiliate links: as an Amazon Associate we earn from qualifying purchases, and Amazon may set its own cookies when you visit
        its site. Maps use OpenFreeMap tiles with OpenStreetMap data. School photos may load from Google.
      </p>
      <h2>Advertising and cookies</h2>
      <p>
        We use Google AdSense to show ads on this site. Third-party vendors, including Google, use cookies to serve ads based on a user&apos;s prior
        visits to this website or other websites. Google&apos;s use of advertising cookies enables it and its partners to serve ads to you based on your
        visit to this site and/or other sites on the Internet.
      </p>
      <p>
        These vendors may place and read cookies on your browser, or use web beacons and IP addresses, to collect information as a result of ad serving
        on this site.
      </p>
      <p>
        You may opt out of personalized advertising by visiting{" "}
        <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">
          Google Ads Settings
        </a>
        . You can also opt out of some third-party vendors&apos; use of cookies for personalized advertising at{" "}
        <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">
          www.aboutads.info/choices
        </a>
        .
      </p>
      <p>
        For more information about how Google uses data, see{" "}
        <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">
          How Google uses information from sites or apps that use our services
        </a>
        .
      </p>
      <h2>Contact</h2>
      <p>
        Questions about this policy can be sent to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or through our{" "}
        <a href="/contact">contact page</a>.
      </p>
    </div>
  );
}
