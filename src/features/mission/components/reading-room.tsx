"use client";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { passages } from "../content/reading";
import { useMission } from "./mission-provider";
export function ReadingRoom() {
  const { state, units, update } = useMission(),
    [index, setIndex] = useState(0),
    [decompose, setDecompose] = useState(false),
    [highlight, setHighlight] = useState(false),
    [assisted, setAssisted] = useState<Set<string>>(new Set()),
    [choice, setChoice] = useState<number | null>(null);
  const p = passages[index];
  return (
    <div className="mission-stack">
      <header className="mission-head">
        <p className="mission-kicker">Lecture cumulative · textes originaux</p>
        <h1>
          Retrouver les patterns
          <br />
          dans une histoire.
        </h1>
        <p>
          Des textes courts pour les paliers de 50 et 100 unités. Les mots de
          liaison nécessaires peuvent dépasser le référentiel : ce n’est pas une
          couverture lexicale certifiée.
        </p>
      </header>
      <div className="mission-actions">
        {[50, 100, 200, 400, 1000, 2000].map((t) => (
          <span key={t} className="mission-muted">
            Palier {t} :{" "}
            {passages.some((p) => p.tier === t)
              ? `${passages.filter((p) => p.tier === t).length} textes disponibles`
              : "non publié"}
          </span>
        ))}
      </div>
      <nav className="mission-actions" aria-label="Textes disponibles">
        {passages.map((text, i) => (
          <Button
            key={text.id}
            aria-pressed={i === index}
            onClick={() => {
              setIndex(i);
              setChoice(null);
              setDecompose(false);
            }}
          >
            {text.kind} · {text.tier}
          </Button>
        ))}
      </nav>
      <article className="mission-session mission-stack">
        <h2 lang="en">{p.title}</h2>
        <div className="mission-actions">
          <Button
            aria-pressed={decompose}
            onClick={() => {
              if (!decompose)
                setAssisted((previous) => new Set([...previous, p.id]));
              setDecompose((v) => !v);
            }}
          >
            {decompose
              ? "Lire sans interruption"
              : "Décomposer en blocs de sens"}
          </Button>
          <Button
            aria-pressed={highlight}
            onClick={() => setHighlight((v) => !v)}
          >
            {highlight ? "Masquer les liens" : "Relier les blocs aux fiches"}
          </Button>
        </div>
        <div
          className={decompose ? "mission-stack" : "mission-sentence"}
          lang="en"
        >
          {p.blocks.map((b, i) =>
            decompose ? (
              <div key={i} className="mission-panel">
                <p className="mission-sentence">{b.en}</p>
                <p lang="fr" className="mission-translation">
                  {b.fr}
                </p>
                {b.unitId && (
                  <Link lang="fr" href={`/mission/library?unit=${b.unitId}`}>
                    Construction :{" "}
                    {units.find((u) => u.id === b.unitId)?.canonical}
                  </Link>
                )}
              </div>
            ) : (
              <span key={i}>
                {highlight && b.unitId ? (
                  <Link href={`/mission/library?unit=${b.unitId}`}>
                    <mark>{b.en}</mark>
                  </Link>
                ) : (
                  b.en
                )}{" "}
              </span>
            ),
          )}
        </div>
        <section className="mission-panel mission-stack">
          <h3>Le sens d’ensemble</h3>
          <p>{p.question}</p>
          <div className="mission-stack">
            {p.choices.map((c, i) => (
              <Button
                key={c}
                disabled={choice !== null}
                onClick={() => {
                  setChoice(i);
                  update((s) => ({
                    ...s,
                    assessments: [
                      ...s.assessments,
                      {
                        id: crypto.randomUUID(),
                        cycle: Math.min(3, Math.ceil(s.enrollment.day / 7)) as
                          1 | 2 | 3,
                        kind: assisted.has(p.id)
                          ? "reading-assisted"
                          : "reading",
                        passageId: p.id,
                        score: i === p.correct ? 1 : 0,
                        total: 1,
                        attemptIds: [],
                        createdAt: new Date().toISOString(),
                      },
                    ],
                  }));
                }}
              >
                {c}
              </Button>
            ))}
          </div>
          <div className="mission-feedback" aria-live="polite">
            {choice !== null && (
              <p>
                <strong>{choice === p.correct ? "Oui." : "À relire."}</strong>{" "}
                {p.why}
              </p>
            )}
          </div>
          <p className="mission-muted">
            {state.assessments.filter((a) => a.passageId === p.id).length}{" "}
            lecture(s) évaluée(s). Les relectures ne sont pas présentées comme
            des textes inédits.
          </p>
        </section>
      </article>
      <section className="mission-panel mission-stack">
        <h2>Continuer dans la bibliothèque DLI</h2>
        <p>
          Le roman Essential 1000 possède son propre référentiel. Les
          annotations et carnets historiques restent dans leurs espaces.
        </p>
        <div className="mission-actions">
          <a href="/fiction">The Essential 1000 · roman</a>
          <a href="/correspondence">Correspondances</a>
          <a href="/classic?book=wuthering-heights">Wuthering Heights</a>
          <a href="/excerpt?book=atonement">Bribes de romans</a>
        </div>
        <p className="mission-muted">
          Les liens de la mission ouvrent des fiches contextualisées ; une
          ressemblance lexicale ne prouve pas que le sens est identique.
        </p>
      </section>
    </div>
  );
}
