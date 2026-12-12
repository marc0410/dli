"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
const links = [
  ["", "Aujourd’hui"],
  ["session", "Session"],
  ["library", "Référentiel"],
  ["grammar", "Contrastes"],
  ["review", "Révisions"],
  ["reading", "Lectures"],
  ["results", "Bilan"],
];
export function MissionNav() {
  const path = usePathname();
  return (
    <nav className="mission-nav" aria-label="Mission 2000">
      {links.map(([slug, label]) => (
        <Link
          key={slug}
          href={`/mission${slug ? `/${slug}` : ""}`}
          aria-current={
            path === `/mission${slug ? `/${slug}` : ""}` ? "page" : undefined
          }
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
