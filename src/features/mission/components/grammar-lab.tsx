"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { contrasts } from "../content/contrasts";
import { useMission } from "./mission-provider";
export function GrammarLab() {
  const { state, units, update } = useMission(),
    [group, setGroup] = useState(0),
    [cursor, setCursor] = useState(0),
    [choice, setChoice] = useState<number | null>(null),
    [show, setShow] = useState(false);
  const c = contrasts[group],
    q = c.questions[cursor];
  function select(i: number) {
    setGroup(i);
    setCursor(0);
    setChoice(null);
    setShow(false);
  }
  return (
    <div className="mission-stack">
      <header className="mission-head">
        <p className="mission-kicker">Semantic Contrast Engine</p>
        <h1>
          Un petit changement,
          <br />
          un autre sens.
        </h1>
        <p>
          Explorez une difficulté en quelques phrases. Ce laboratoire guidé ne
          compte pas comme un test à l’aveugle.
        </p>
      </header>
      <nav className="mission-actions" aria-label="Familles de contrastes">
        {contrasts.map((g, i) => (
          <Button
            key={g.id}
            aria-pressed={group === i}
            onClick={() => select(i)}
          >
            {g.title}
          </Button>
        ))}
      </nav>
      <section className="mission-panel mission-stack">
        <h2>{c.title}</h2>
        <Button aria-expanded={show} onClick={() => setShow((x) => !x)}>
          {show ? "Masquer les repères" : "Comparer les constructions"}
        </Button>
        {show &&
          c.examples.map(([en, fr, note]) => (
            <article className="mission-row" key={en}>
              <div>
                <p className="mission-sentence" lang="en">
                  {en}
                </p>
                <p>{fr}</p>
                <p className="mission-muted">{note}</p>
              </div>
            </article>
          ))}
        <p className="mission-muted">
          Question {cursor + 1}/{c.questions.length}
        </p>
        <p className="mission-sentence" lang="en">
          {q.en}
        </p>
        <p>{q.prompt}</p>
        <div className="mission-actions">
          {q.choices.map((label, i) => (
            <Button
              key={label}
              disabled={choice !== null}
              onClick={() => {
                setChoice(i);
                const u = units.find((u) => u.id === c.unitId);
                if (!u) return;
                update((s) => ({
                  ...s,
                  attempts: [
                    ...s.attempts,
                    {
                      id: crypto.randomUUID(),
                      unitId: u.id,
                      senseId: u.senses[0].id,
                      exampleId: `contrast-${c.id}-${cursor}`,
                      cycle: Math.min(
                        3,
                        Math.ceil(state.enrollment.day / 7),
                      ) as 1 | 2 | 3,
                      exercise: "contrast",
                      answer: label,
                      outcome: i === q.answer ? "correct" : "incorrect",
                      hints: show ? 1 : 0,
                      independent: false,
                      createdAt: new Date().toISOString(),
                      contentVersion: 1,
                      source: "deterministic",
                    },
                  ],
                }));
              }}
            >
              {label}
            </Button>
          ))}
        </div>
        <div className="mission-feedback" aria-live="polite">
          {choice !== null && (
            <>
              <p>
                <strong>
                  {choice === q.answer
                    ? "Bonne distinction."
                    : "Distinction à reprendre."}
                </strong>{" "}
                {q.why}
              </p>
              <Button
                onClick={() => {
                  setCursor((cursor + 1) % c.questions.length);
                  setChoice(null);
                }}
              >
                Question suivante
              </Button>
            </>
          )}
        </div>
        <p className="mission-muted">
          Les erreurs alimentent votre mémoire personnelle. Ces phrases guidées
          ne valident pas la maîtrise d’une unité.
        </p>
      </section>
    </div>
  );
}
