"use client";
import { useState } from "react";
import { Button } from "./ui/button";
import {
  findCandidates,
  type LexicalEntry,
} from "@/features/mission/domain/matching";
export function MissionReadingBridge({ mainId }: { mainId: string }) {
  const [matches, setMatches] = useState<ReturnType<typeof findCandidates>>([]),
    [status, setStatus] = useState(""),
    [highlight, setHighlight] = useState(false);
  async function inspect() {
    setStatus("Repérage du passage affiché…");
    try {
      const r = await fetch("/mission/lexicon");
      if (!r.ok) throw new Error();
      const data: LexicalEntry[] = await r.json();
      const main = document.getElementById(mainId);
      const prose = main?.querySelectorAll(
        ".classic-prose [lang=en],.fragment-card [lang=en],.correspondence-stage [lang=en],.paragraph .en,.easy-reading .en",
      );
      const source = prose?.length
        ? [...prose].map((e) => e.textContent).join(" ")
        : (main?.innerText ?? "");
      const candidates = findCandidates(source.slice(0, 100000), data);
      setMatches(candidates);
      setStatus(
        `${candidates.length} rapprochements possibles. Vérifiez le sens dans le passage ; aucune maîtrise n’est validée.`,
      );
    } catch {
      setStatus(
        "Le repérage est indisponible. Les annotations et la lecture restent disponibles.",
      );
    }
  }
  return (
    <aside style={{ maxWidth: 1000, margin: "24px auto", padding: "0 24px" }}>
      <details>
        <summary>Mission 2000 · relier cette lecture au référentiel</summary>
        <p style={{ margin: "16px 0" }}>
          Repérage indicatif sur le texte affiché, sans modification du livre ni
          des annotations.
        </p>
        <div className="actions">
          <Button onClick={() => void inspect()}>
            Repérer les unités dans ce passage
          </Button>
          <Button
            aria-pressed={highlight}
            onClick={() => setHighlight((v) => !v)}
          >
            Surligner les correspondances dans le glossaire
          </Button>
          <a href="/mission">Ouvrir la mission</a>
        </div>
        <p role="status" style={{ margin: "16px 0" }}>
          {status}
        </p>
        {matches.slice(0, 30).map((m) => (
          <p
            key={m.unit.id}
            style={{ padding: "10px 0", borderBottom: "1px solid var(--line)" }}
          >
            <a href={`/mission/library?unit=${m.unit.id}`}>
              <span
                lang="en"
                style={
                  highlight
                    ? { background: "var(--blush)", padding: "2px 5px" }
                    : undefined
                }
              >
                {m.quote}
              </span>{" "}
              — {m.unit.fr}
            </a>
          </p>
        ))}
      </details>
    </aside>
  );
}
