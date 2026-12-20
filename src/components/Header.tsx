"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "./Logo";
import { STORE_URL } from "@/lib/site";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/cities", label: "Cities" },
  { href: "/counties", label: "Counties" },
  { href: "/listings", label: "Listings" },
  { href: "/compare", label: "Compare" },
  { href: "/guides/how-to-choose-a-catholic-school", label: "Guide" },
  { href: "/partnerships", label: "Partnerships" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const path = usePathname() || "/";
  const [open, setOpen] = useState(false);
  return (
    <header className="site-bar">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="wrap">
        <Link href="/" aria-label="California Catholic Schools home">
          <Logo />
        </Link>
        <button type="button" className="menu-btn" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen((v) => !v)}>
          Menu
        </button>
        <nav id="site-nav" className={open ? "nav open" : "nav"} aria-label="Main">
          {LINKS.map((link) => {
            const current = link.href === "/" ? path === "/" : path.startsWith(link.href);
            return (
              <Link key={link.href} href={link.href} aria-current={current ? "page" : undefined} onClick={() => setOpen(false)}>
                {link.label}
              </Link>
            );
          })}
          <a className="store" href={STORE_URL} target="_blank" rel="sponsored nofollow noopener">
            Store
          </a>
        </nav>
      </div>
      <div className="stripes" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
    </header>
  );
}
