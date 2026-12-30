"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { thumbPhoto } from "@/lib/photo";
import { prepareIndex, suggest, type SearchIndex, type SearchIndexFile, type Suggestion } from "@/lib/search";

let indexPromise: Promise<SearchIndex> | null = null;

export function loadSearchIndex(): Promise<SearchIndex> {
  if (!indexPromise) {
    indexPromise = fetch("/search/index.json")
      .then((response) => {
        if (!response.ok) throw new Error("index");
        return response.json() as Promise<SearchIndexFile>;
      })
      .then(prepareIndex)
      .catch((error) => {
        indexPromise = null;
        throw error;
      });
  }
  return indexPromise;
}

export const LOCATION_KEY = "ccs:loc";
export const LOCATION_EVENT = "ccs:location";

type Chip = { label: string; query: string; near?: boolean };

export function SchoolSearch({
  mode = "home",
  heading,
  initialQuery = "",
  placeholder = "Search by school, city or ZIP",
  chips = [],
  scopeCity = "",
  scopeCityName = "",
}: {
  mode?: "home" | "serp";
  heading?: React.ReactNode;
  initialQuery?: string;
  placeholder?: string;
  chips?: Chip[];
  /** On a city page, searches that name no other place stay in this city. */
  scopeCity?: string;
  scopeCityName?: string;
}) {
  const router = useRouter();
  const listId = `ss-${useId().replace(/:/g, "")}`;
  const inputRef = useRef<HTMLInputElement>(null);
  const [index, setIndex] = useState<SearchIndex | null>(null);
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [status, setStatus] = useState("");
  const [leaving, setLeaving] = useState(false);
  const [picker, setPicker] = useState<string | null>(null);

  function ensureIndex() {
    if (index) return;
    loadSearchIndex()
      .then(setIndex)
      .catch(() => setStatus("Suggestions could not load. Press Enter to search."));
  }

  useEffect(() => {
    if (mode !== "home") return;
    let idleId = 0;
    let timeoutId = 0;
    const start = () => ensureIndex();
    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(start, { timeout: 2500 });
    } else {
      timeoutId = window.setTimeout(start, 1);
    }
    return () => {
      if (idleId && typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idleId);
      if (timeoutId) window.clearTimeout(timeoutId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const suggestions = useMemo(() => (index ? suggest(index, query, 8, scopeCity) : []), [index, query, scopeCity]);

  useEffect(() => setActive(-1), [query]);

  function go(href: string) {
    if (mode === "home" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLeaving(true);
      router.prefetch(href);
      window.setTimeout(() => router.push(href), 650);
      return;
    }
    router.push(href);
  }

  function scoped(q: string) {
    if (!scopeCity || !index) return q;
    const named = suggest(index, q, 8).some((s) => s.kind === "city" || s.kind === "zip");
    return named ? q : `${q} in ${scopeCityName}`;
  }

  function open1(s: Suggestion) {
    if (s.kind === "school") return go(`/listings/${s.slug}`);
    if (s.kind === "city" && s.listed) return go(`/cities/${s.slug}`);
    return go(`/search?q=${encodeURIComponent(s.label)}`);
  }

  function nearMe(label: string) {
    if (!navigator.geolocation) {
      setPicker(label);
      return;
    }
    setStatus("Finding your location…");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Number(position.coords.latitude.toFixed(4));
        const lng = Number(position.coords.longitude.toFixed(4));
        try {
          window.localStorage.setItem(LOCATION_KEY, JSON.stringify({ lat, lng, at: Date.now() }));
          window.dispatchEvent(new Event(LOCATION_EVENT));
        } catch {
          // Storage can be off; the search still works.
        }
        setStatus("");
        go(`/search?${new URLSearchParams({ q: label, lat: String(lat), lng: String(lng) }).toString()}`);
      },
      () => {
        setStatus("");
        setPicker(label);
      },
      { timeout: 8000, maximumAge: 600000 },
    );
  }

  function submit() {
    if (open && active >= 0 && suggestions[active]) return open1(suggestions[active]);
    const q = query.trim();
    if (!q) {
      inputRef.current?.focus();
      return;
    }
    if (/\bnear me\b|\bnearby\b/i.test(q)) return nearMe(q);
    go(`/search?q=${encodeURIComponent(scoped(q))}`);
  }

  async function lucky() {
    try {
      const slugs = (await (await fetch("/search/lucky.json")).json()) as string[];
      const pool = scopeCity && index ? index.schools.filter((s) => s.citySlug === scopeCity).map((s) => s.slug) : slugs;
      if (!pool.length) {
        setStatus("Listings are on the way. Try again soon.");
        return;
      }
      go(`/listings/${pool[Math.floor(Math.random() * pool.length)]}`);
    } catch {
      setStatus("Could not pick a school right now.");
    }
  }

  const expanded = open && suggestions.length > 0;

  return (
    <div className={mode === "serp" ? "g-stage serp" : "g-stage"}>
      {leaving ? (
        <div className="intro" role="status">
          <div>
            <div className="bar" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
            <p>Finding Catholic schools…</p>
          </div>
        </div>
      ) : null}
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        {heading ? <h1 className="g-heading">{heading}</h1> : null}
        <div className={expanded ? "g-box open" : "g-box"}>
          <span className="g-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20">
              <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M16 16l5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </span>
          <input
            ref={inputRef}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={expanded}
            aria-controls={listId}
            aria-activedescendant={expanded && active >= 0 ? `${listId}-${active}` : undefined}
            aria-label={placeholder}
            autoComplete="off"
            enterKeyHint="search"
            placeholder={placeholder}
            value={query}
            onFocus={() => {
              ensureIndex();
              setOpen(true);
            }}
            onChange={(event) => {
              ensureIndex();
              setQuery(event.target.value);
              setOpen(true);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setOpen(true);
                setActive((i) => (suggestions.length ? (i + 1) % suggestions.length : -1));
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                setActive((i) => (suggestions.length ? (i - 1 + suggestions.length) % suggestions.length : -1));
              } else if (event.key === "Escape") {
                setOpen(false);
              } else if (event.key === "Tab" && expanded && active >= 0 && suggestions[active] && suggestions[active].kind !== "school") {
                // Tab completes the highlighted suggestion into the box.
                event.preventDefault();
                setQuery(suggestions[active].label);
              }
            }}
            onBlur={() => window.setTimeout(() => setOpen(false), 150)}
          />
          {query ? (
            <button
              type="button"
              className="g-clear"
              aria-label="Clear search"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
            >
              ×
            </button>
          ) : null}
          <button type="button" className="g-loc" aria-label="Catholic schools near me" title="Near me" onClick={() => nearMe(query.trim() || "Catholic schools near me")}>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        {expanded ? (
          <ul className="g-list" id={listId} role="listbox" aria-label="Suggestions">
            {suggestions.map((s, i) => (
              <li
                key={s.key}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(event) => {
                  event.preventDefault();
                  open1(s);
                }}
              >
                {s.kind === "school" && s.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="g-thumb" src={thumbPhoto(s.photo, 36).src} alt="" width={36} height={36} referrerPolicy="no-referrer" />
                ) : (
                  <span className="g-row-icon" aria-hidden="true">
                    {s.kind === "school" ? <SchoolIcon /> : s.kind === "query" ? <SearchIcon /> : <PinIcon />}
                  </span>
                )}
                <span>
                  <Highlight label={s.label} query={query} />
                </span>
                <span className="g-hint">{s.hint}</span>
              </li>
            ))}
          </ul>
        ) : null}
        {mode === "home" ? (
          <div className="g-go-row">
            <button type="submit" className="g-go primary">
              Search Schools
            </button>
            <button type="button" className="g-go" onClick={lucky}>
              I&apos;m Feeling Lucky
            </button>
          </div>
        ) : null}
      </form>
      {mode === "home" && chips.length ? (
        <div className="g-chips">
          {chips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              className="g-chip"
              onClick={() => (chip.near ? nearMe(chip.query) : go(`/search?q=${encodeURIComponent(chip.query)}`))}
            >
              {chip.label}
            </button>
          ))}
        </div>
      ) : null}
      {picker ? (
        <div className="g-picker" role="dialog" aria-label="Choose a city">
          <p style={{ margin: "0 0 6px" }}>Location is off. Pick a city, or type a city or ZIP in the search box.</p>
          {(index?.cities || [])
            .slice()
            .sort((a, b) => b.count - a.count)
            .slice(0, 30)
            .map((city) => (
              <button key={city.slug} type="button" onClick={() => go(`/search?q=${encodeURIComponent(`${picker.replace(/near me|nearby/gi, "").trim() || "Catholic schools"} in ${city.name}`)}`)}>
                {city.name}
              </button>
            ))}
        </div>
      ) : null}
      {status ? (
        <p className="g-note" aria-live="polite">
          {status}
        </p>
      ) : null}
    </div>
  );
}

function Highlight({ label, query }: { label: string; query: string }) {
  const typed = query.trim();
  const at = typed ? label.toLowerCase().indexOf(typed.toLowerCase()) : -1;
  if (at < 0) return <b>{label}</b>;
  return (
    <>
      {at > 0 ? <b>{label.slice(0, at)}</b> : null}
      <span className="typed">{label.slice(at, at + typed.length)}</span>
      {at + typed.length < label.length ? <b>{label.slice(at + typed.length)}</b> : null}
    </>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18">
      <circle cx="11" cy="11" r="6" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M16 16l4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18">
      <path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="11" r="2" fill="currentColor" />
    </svg>
  );
}

function SchoolIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18">
      <path d="M3 9l9-5 9 5-9 5-9-5z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M7 11.5V16c2.8 2 7.2 2 10 0v-4.5" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}
