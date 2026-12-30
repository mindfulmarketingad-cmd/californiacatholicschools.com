import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { AffiliateDisclosure } from "@/components/AffiliateDisclosure";
import { RelatedGuides } from "@/components/RelatedGuides";
import type { FaqItem } from "@/content/faq";
import { absoluteUrl, SITE_NAME } from "@/lib/site";

export const GUIDE_PUBLISHED = "2026-12-30";

export function GuideArticle({
  path,
  title,
  description,
  faq,
  faqHeading,
  children,
}: {
  path: string;
  title: string;
  description: string;
  faq: FaqItem[];
  faqHeading: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <Breadcrumbs
        items={[
          { href: "/guides", label: "Guides" },
          { href: path, label: title },
        ]}
      />
      <div className="wrap">
        <article className="prose guide-article" style={{ paddingBottom: 12 }}>
          <div className="hero" style={{ paddingBottom: 0 }}>
            <p className="kicker">Published December 30, 2026</p>
            <h1>{title}</h1>
            <p>{description}</p>
          </div>
          <AffiliateDisclosure />
          {children}
        </article>
        <Faq items={faq} heading={faqHeading} />
        <RelatedGuides exclude={path} />
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: title,
          description,
          datePublished: GUIDE_PUBLISHED,
          dateModified: GUIDE_PUBLISHED,
          mainEntityOfPage: absoluteUrl(path),
          author: { "@type": "Organization", name: SITE_NAME },
          publisher: { "@type": "Organization", name: SITE_NAME, logo: { "@type": "ImageObject", url: absoluteUrl("/icon.svg") } },
        }}
      />
    </>
  );
}
