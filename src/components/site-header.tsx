"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";

export type SiteArea =
  "keats" | "fiction" | "correspondence" | "classic" | "excerpt";

const links: Record<SiteArea | "mission", { label: string; href: string }[]> = {
  mission: [
    { label: "Mission 2000", href: "/mission" },
    { label: "The Essential 1000 · roman", href: "/fiction" },
    { label: "Correspondances", href: "/correspondence" },
    { label: "John Keats", href: "/" },
  ],
  keats: [
    { label: "Le livre", href: "#book" },
    { label: "Lecture", href: "#read" },
    { label: "Atelier", href: "#practice" },
    { label: "Carnet", href: "#notebook" },
    { label: "Correspondances", href: "/correspondence" },
    { label: "The Essential 1000", href: "/fiction" },
  ],
  fiction: [
    { label: "Le roman", href: "#book" },
    { label: "Lecture", href: "#read" },
    { label: "Atelier", href: "#practice" },
    { label: "Bibliothèque", href: "#library" },
    { label: "Romans", href: "#catalog" },
    { label: "Correspondances", href: "/correspondence" },
  ],
  correspondence: [
    { label: "Romans", href: "/fiction#catalog" },
    { label: "Correspondances", href: "/correspondence" },
    { label: "The Essential 1000", href: "/fiction" },
    { label: "John Keats", href: "/" },
  ],
  classic: [
    { label: "Romans", href: "/fiction#catalog" },
    { label: "The Essential 1000", href: "/fiction" },
    { label: "John Keats", href: "/" },
  ],
  excerpt: [
    { label: "Romans", href: "/fiction#catalog" },
    { label: "The Essential 1000", href: "/fiction" },
    { label: "John Keats", href: "/" },
  ],
};

export function SiteHeader({ area }: { area: SiteArea | "mission" }) {
  const compact = ["correspondence", "classic", "excerpt", "mission"].includes(
    area,
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <header
      className={`masthead ${compact ? "excerpt-masthead" : ""} sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-line bg-paper px-5 py-3 md:px-10`}
    >
      <a
        href={area === "correspondence" ? "/fiction" : "/"}
        aria-label="DLI, le livre"
        className="group flex items-center gap-2 text-ink no-underline"
      >
        <Icon
          name="book-open"
          size={24}
          className="text-wine transition-transform group-hover:-rotate-6"
        />
        <span className="font-semibold tracking-[.2em]">
          DLI
          {!compact && (
            <small className="ml-2 hidden text-[9px] font-normal tracking-[.18em] text-muted sm:inline">
              DEEP LITERARY IMMERSION
            </small>
          )}
        </span>
      </a>
      <a
        href="/mission"
        className="mission-mobile-entry"
        aria-current={area === "mission" ? "page" : undefined}
      >
        Mission 2000
      </a>
      <button
        type="button"
        className="inline-flex min-h-11 items-center gap-2 rounded border border-line px-3 text-sm text-ink md:hidden"
        aria-expanded={mobileOpen}
        aria-controls="primary-navigation"
        aria-label={
          mobileOpen ? "Fermer la navigation" : "Ouvrir la navigation"
        }
        onClick={() => setMobileOpen((open) => !open)}
      >
        <Icon name={mobileOpen ? "close-circle" : "menu"} size={20} />
        <span>Navigation</span>
      </button>
      <nav
        id="primary-navigation"
        aria-label="Navigation principale"
        className={`${mobileOpen ? "flex" : "hidden md:flex"} w-full flex-col items-stretch gap-1 text-sm text-muted md:w-auto md:flex-row md:items-center md:justify-center md:gap-x-7`}
      >
        {(area === "mission"
          ? links[area]
          : [...links[area], { label: "Mission 2000", href: "/mission" }]
        ).map((link) => (
          <a
            key={link.label}
            href={link.href}
            aria-current={
              compact && link.href === `/${area}` ? "page" : undefined
            }
            onClick={() => setMobileOpen(false)}
            className={`relative rounded-sm px-2 py-3 transition-colors hover:bg-paper hover:text-wine md:px-0 md:py-2 ${link.href === "/mission" ? "mission-desktop-entry" : ""}`}
          >
            {link.label}
          </a>
        ))}
      </nav>
      {!compact && (
        <div className="flex items-center gap-1 text-muted">
          <Button tone="quiet" data-act="session" className="gap-2 px-3">
            <Icon name="clock" size={18} />
            <span id="head-time">Session</span>
          </Button>
          <Button
            tone="quiet"
            data-act="settings"
            aria-label="Réglages"
            className="px-2"
          >
            <Icon name="setting-2" size={18} />
          </Button>
        </div>
      )}
    </header>
  );
}
