"use client";

import { useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import { AnimatedReadingSurface } from "@/components/animated-reading-surface";
import { MissionReadingBridge } from "@/components/mission-reading-bridge";
import { SiteFooter } from "@/components/site-footer";
import { SiteArea, SiteHeader } from "@/components/site-header";

const pages: Record<SiteArea, { body: string; main: string; title: string; footer: string }> = {
  keats: { body: "", main: "main", title: "DLI — Letters to Fanny Brawne", footer: "John Keats · Fanny Brawne" },
  fiction: { body: "fiction-page", main: "main", title: "DLI — The Last Letter I Wrote for Her", footer: "The Essential 1000" },
  correspondence: { body: "excerpt-page correspondence-page", main: "correspondence-main", title: "DLI — Correspondances", footer: "10 correspondances · 100 moments" },
  classic: { body: "classic-page", main: "classic-main", title: "DLI — Classic Reader", footer: "Classiques · lecture bilingue" },
  excerpt: { body: "excerpt-page", main: "excerpt-main", title: "DLI — Bribes marquantes", footer: "Romans · bribes et scènes" }
};

export function LegacyPage({ area }: { area: SiteArea }) {
  const reduceMotion = useReducedMotion();
  const config = pages[area];
  useEffect(() => {
    document.body.className = config.body;
    if (area === "fiction") document.body.dataset.course = "fiction";
    else delete document.body.dataset.course;
    document.title = config.title;
    let active = true;
    const main = document.getElementById(config.main);
    const dialog = document.getElementById("dialog") as HTMLDialogElement | null;
    const lookup = document.getElementById("lookup");
    if (!main) return;
    void (async () => {
      if (area === "keats" || area === "fiction") {
        if (dialog && lookup) {
          const reader = await import("@/legacy/app");
          if (active) await reader.initialize(area, main, dialog, lookup);
        }
      } else if (area === "correspondence") {
        const reader = await import("@/legacy/correspondence-reader");
        if (active) reader.initialize(main);
      } else if (area === "classic") {
        const reader = await import("@/legacy/classic-reader");
        if (active) reader.initialize(main);
      } else {
        const reader = await import("@/legacy/excerpt-reader");
        if (active) reader.initialize(main);
      }
    })();
    return () => {
      active = false;
      document.body.className = "";
      delete document.body.dataset.course;
    };
  }, [area, config]);

  const mainId = config.main;
  return <motion.div className="min-h-screen" initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.32, ease: "easeOut" }}>
    <SiteHeader area={area}/>
    <AnimatedReadingSurface id={mainId}><p className="loading px-6 py-20 text-center text-muted">Ouverture de l’espace…</p></AnimatedReadingSurface>
    <MissionReadingBridge mainId={mainId}/><SiteFooter title={config.footer}/>
    {area === "keats" || area === "fiction" ? <><dialog id="dialog" aria-labelledby="dialog-title"/><div id="lookup" className="lookup" hidden/><div id="toast" className="toast" role="status" aria-live="polite"/></> : null}
  </motion.div>;
}
