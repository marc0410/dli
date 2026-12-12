"use client";
import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useMission } from "./mission-provider";
import { blindQuestions } from "../content/assessments";
import { categories, stageLabels, type Cycle } from "../domain/types";
import { createSession } from "../engine/session";
import { median, unitProgress } from "../engine/progress";
export function MissionResults() {
  const { state, units, update } = useMission(),
    session = state.session,
    active = session?.mode === "assessment" && session.step !== "summary",
    q = active
      ? blindQuestions.find(
          (q) => q.id === session.assessmentQuestionIds?.[session.cursor],
        )
      : undefined;
  const used = new Set(state.exposures.map((e) => e.exampleId)),
    form = ["a", "b", "c", "d"].find((f) =>
      blindQuestions.filter((q) => q.form === f).every((q) => !used.has(q.id)),
    ),
    test = blindQuestions.filter((q) => q.form === form);
  const correct = state.attempts.filter(
      (a) =>
        a.outcome === "correct" &&
        !a.hints &&
        !["personal", "typing", "contrast"].includes(a.exercise),
    ),
    timing = median(
      correct.flatMap((a) =>
        a.recognitionMs === undefined ? [] : [a.recognitionMs],
      ),
    );
  const scored = state.attempts.filter(
      (a) =>
        !["skipped", "uncertain"].includes(a.outcome) &&
        !["personal", "typing", "contrast"].includes(a.exercise),
    ),
    transfers = scored.filter((a) => a.exercise === "transfer"),
    assisted = scored.filter((a) => a.hints > 0);
  useEffect(() => {
    if (!active || session?.step === "feedback" || session?.paused) return;
    let last = performance.now();
    const t = setInterval(() => {
      const now = performance.now(),
        delta = Math.min(now - last, 1500);
      last = now;
      if (document.hidden) return;
      update((s) =>
        s.session?.mode === "assessment"
          ? {
              ...s,
              netMs: s.netMs + delta,
              session: {
                ...s.session,
                elapsedMs: s.session.elapsedMs + delta,
                promptMs: s.session.promptMs + delta,
              },
            }
          : s,
      );
    }, 1000);
    const visible = () => {
      last = performance.now();
    };
    document.addEventListener("visibilitychange", visible);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [active, session?.step, session?.paused, update]);
  function begin() {
    if (!test.length) return;
    const id = crypto.randomUUID(),
      now = new Date().toISOString();
    update((s) => {
      const base = createSession(s, units, "learn", id);
      return {
        ...s,
        session: {
          ...base,
          mode: "assessment",
          exercise: "assessment",
          queue: test.map((q) => q.unitId),
          assessmentQuestionIds: test.map((q) => q.id),
          exampleId: test[0].id,
        },
        exposures: [
          ...s.exposures,
          ...test.slice(0, 1).map((q) => ({
            unitId: q.unitId,
            exampleId: q.id,
            createdAt: now,
          })),
        ],
        assessments: [
          ...s.assessments,
          {
            id,
            cycle: base.cycle,
            kind: s.assessments.some(
              (a) => a.kind === "blind" || a.kind === "diagnostic",
            )
              ? "blind"
              : "diagnostic",
            attemptIds: [],
            createdAt: now,
          },
        ],
      };
    });
  }
  function answer(index: number) {
    if (!q || !session) return;
    const id = crypto.randomUUID(),
      outcome = index === q.correct ? "correct" : "incorrect";
    update((s) => ({
      ...s,
      attempts: [
        ...s.attempts,
        {
          id,
          unitId: q.unitId,
          senseId: q.senseId,
          exampleId: q.id,
          cycle: session.cycle,
          exercise: "assessment",
          answer: q.choices[index],
          outcome,
          hints: 0,
          independent: true,
          recognitionMs: s.session!.promptMs,
          createdAt: new Date().toISOString(),
          contentVersion: 1,
          source: "deterministic",
        },
      ],
      assessments: s.assessments.map((a) =>
        a.id === session.id ? { ...a, attemptIds: [...a.attemptIds, id] } : a,
      ),
      session: {
        ...s.session!,
        step: "feedback",
        draft: q.choices[index],
        lastOutcome: outcome,
      },
    }));
  }
  return (
    <div className="mission-stack">
      <header className="mission-head">
        <p className="mission-kicker">
          Mesurer les acquis, sans promesse de niveau
        </p>
        <h1>Votre bilan de lecture</h1>
        <p>
          Reconnaissance, transfert et rétention sont distincts. Les réponses
          libres sont auto-évaluées ; les QCM ont une correction déterministe.
        </p>
      </header>
      {active && q ? (
        <section className="mission-session mission-stack">
          <p className="mission-kicker">
            Test à l’aveugle · {session.cursor + 1}/{session.queue.length} ·
            sans traduction ni aide
          </p>
          <Button
            onClick={() =>
              update((s) => ({
                ...s,
                session: { ...s.session!, paused: !s.session!.paused },
              }))
            }
          >
            {session.paused ? "Reprendre" : "Pause"}
          </Button>
          {!session.paused && (
            <>
              <p className="mission-sentence" lang="en">
                {q.en}
              </p>
              <p>{q.questionFr}</p>
              <div className="mission-stack">
                {q.choices.map((c, i) => (
                  <Button
                    key={c}
                    disabled={session.step === "feedback"}
                    onClick={() => answer(i)}
                  >
                    {c}
                  </Button>
                ))}
              </div>
              <div className="mission-feedback" aria-live="polite">
                {session.step === "feedback" && (
                  <>
                    <p>
                      {session.lastOutcome === "correct"
                        ? "Réponse juste."
                        : "À retravailler."}{" "}
                      {q.explanationFr}
                    </p>
                    <Button
                      tone="wine"
                      onClick={() =>
                        update((s) => {
                          const n = s.session!.cursor + 1;
                          const next = blindQuestions.find(
                            (item) =>
                              item.id === s.session!.assessmentQuestionIds?.[n],
                          );
                          return {
                            ...s,
                            exposures:
                              next &&
                              !s.exposures.some((e) => e.exampleId === next.id)
                                ? [
                                    ...s.exposures,
                                    {
                                      unitId: next.unitId,
                                      exampleId: next.id,
                                      createdAt: new Date().toISOString(),
                                    },
                                  ]
                                : s.exposures,
                            session: {
                              ...s.session!,
                              cursor: n,
                              step:
                                n >= s.session!.queue.length
                                  ? "summary"
                                  : "probe",
                              exercise: "assessment",
                              exampleId:
                                s.session!.assessmentQuestionIds?.[n] ?? "",
                              promptMs: 0,
                              draft: "",
                              submitted: false,
                            },
                          };
                        })
                      }
                    >
                      Question suivante
                    </Button>
                  </>
                )}
              </div>
            </>
          )}
        </section>
      ) : (
        <section className="mission-panel mission-stack">
          <h2>Diagnostic et bilans indépendants</h2>
          <p>
            Échantillon : 12 unités du premier palier, une par catégorie. Quatre
            formes parallèles éditoriales, non étalonnées scientifiquement. Les
            questions réservées ne sont jamais présentées comme inédites une
            seconde fois.
          </p>
          {session && session.step !== "summary" ? (
            <Link href="/mission/session">
              Terminer la session en cours avant un test
            </Link>
          ) : (
            <Button tone="wine" disabled={!form} onClick={begin}>
              {form
                ? "Commencer 12 questions inédites"
                : "Banque de tests inédits épuisée"}
            </Button>
          )}
          <p className="mission-muted">
            À proposer au démarrage et en fin de cycle. Après J21, le bilan de
            rétention reste disponible ; de nouvelles formes devront être
            publiées si la banque est épuisée.
          </p>
        </section>
      )}
      <div className="mission-statistics">
        <div>
          <strong>
            {scored.filter((a) => a.outcome === "correct" && !a.hints).length}/
            {scored.length}
          </strong>
          <span>réponses justes sans aide</span>
        </div>
        <div>
          <strong>
            {
              transfers.filter((a) => a.outcome === "correct" && !a.hints)
                .length
            }
            /{transfers.length}
          </strong>
          <span>tests de transfert réussis sans aide</span>
        </div>
        <div>
          <strong>
            {timing === null ? "—" : `${(timing / 1000).toFixed(1)} s`}
          </strong>
          <span>
            médiane déclarée ·{" "}
            {correct.filter((a) => a.recognitionMs !== undefined).length}{" "}
            réponses
          </span>
        </div>
        <div>
          <strong>
            {assisted.length}/{scored.length}
          </strong>
          <span>réponses avec assistance</span>
        </div>
      </div>
      <section className="mission-panel mission-stack">
        <h2>Progression par catégorie</h2>
        <div className="mission-scroll">
          <table>
            <thead>
              <tr>
                <th>Catégorie</th>
                <th>Disponibles</th>
                <th>Reconnues</th>
                <th>Retenues</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => {
                const subset = units.filter((u) => u.category === c);
                return (
                  <tr key={c}>
                    <th>{c}</th>
                    <td>{subset.length}</td>
                    <td>
                      {
                        subset.filter((u) =>
                          ["recognized", "automatic", "retained"].includes(
                            unitProgress(state, u.id).stage,
                          ),
                        ).length
                      }
                      /{subset.length}
                    </td>
                    <td>
                      {
                        subset.filter(
                          (u) => unitProgress(state, u.id).stage === "retained",
                        ).length
                      }
                      /{subset.length}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      <section className="mission-panel mission-stack">
        <h2>Historique des évaluations</h2>
        {!state.assessments.length && (
          <p>Aucun test terminé. Commencez par le diagnostic ou une lecture.</p>
        )}
        {state.assessments.map((a) => {
          const attempts = state.attempts.filter((x) =>
            a.attemptIds.includes(x.id),
          );
          return (
            <div className="mission-row" key={a.id}>
              <span>
                {a.kind} · cycle {a.cycle as Cycle} ·{" "}
                {new Date(a.createdAt).toLocaleDateString("fr-FR")}
              </span>
              <span>
                {a.score ??
                  attempts.filter((x) => x.outcome === "correct").length}
                /{a.total ?? attempts.length}
                {!a.total ? ` réponses sur 12 prévues` : ""}
              </span>
            </div>
          );
        })}
      </section>
      <details>
        <summary>Comprendre les états</summary>
        {Object.entries(stageLabels).map(([key, label]) => (
          <p key={key}>
            <strong>{label}</strong> :{" "}
            {
              {
                unseen: "aucun contexte rencontré",
                exposed: "lecture seulement, aucune validation",
                recognized:
                  "au moins deux contextes indépendants corrects sans aide par sens",
                automatic:
                  "au moins trois contextes, avec temps déclaré amélioré",
                retained:
                  "rappel correct au moins sept jours après le premier succès",
              }[key]
            }
          </p>
        ))}
        <p>
          Une erreur ultérieure réduit la confiance. Les seuils sont ajustables
          dans les réglages. Aucun résultat n’est une certification CECRL.
        </p>
      </details>
    </div>
  );
}
