"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { useMission } from "./mission-provider";
import {
  activateExample,
  advanceUnit,
  chooseExample,
  createSession,
  expose,
  recordAttempt,
} from "../engine/session";
import { typingMatches } from "../engine/progress";
import { getExamples } from "../storage/examples";
import type { Example, Outcome } from "../domain/types";
const labels = {
  probe: "Premier regard · sans aide",
  discovery: "Découvrir la construction",
  recall: "Retrouver le sens",
  transfer: "Transférer dans un autre contexte",
  typing: "Reconstruire en anglais",
  personal: "Votre phrase personnelle",
  feedback: "Retour sur votre réponse",
  summary: "Bloc terminé",
};
export function SessionShell() {
  const { state, units, update, error } = useMission(),
    session = state.session,
    [batch, setBatch] = useState<Example[]>([]),
    [loadError, setLoadError] = useState(""),
    [retry, setRetry] = useState(0),
    [fullError, setFullError] = useState("");
  const root = useRef<HTMLElement>(null),
    reduced = useReducedMotion();
  const unitId = session?.queue[session.cursor],
    unit = units.find((u) => u.id === unitId),
    example = batch.find((e) => e.id === session?.exampleId);
  useEffect(() => {
    if (!unitId) return;
    let active = true;
    getExamples(unitId)
      .then((data) => {
        if (!active) return;
        setBatch(data);
        setLoadError("");
        update((s) => {
          if (
            !s.session ||
            s.session.queue[s.session.cursor] !== unitId ||
            s.session.exampleId
          )
            return s;
          return activateExample(s, chooseExample(s, data), "probe");
        });
      })
      .catch((e) => {
        if (active) setLoadError(e.message);
      });
    return () => {
      active = false;
    };
  }, [unitId, update, retry]);
  useEffect(() => {
    const next = session?.queue[(session?.cursor ?? 0) + 1];
    if (next) void getExamples(next).catch(() => {});
  }, [session?.queue, session?.cursor]);
  useEffect(() => {
    if (
      !session?.id ||
      session.paused ||
      session.step === "summary" ||
      session.mode === "assessment" ||
      state.enrollment.paused
    )
      return;
    let last = performance.now();
    const tick = () => {
      const now = performance.now(),
        delta = Math.min(now - last, 1500);
      last = now;
      if (document.hidden) return;
      update((s) => {
        const q = s.session;
        if (!q || q.paused || q.step === "summary") return s;
        const answering =
          ["probe", "recall", "transfer", "typing", "personal"].includes(
            q.step,
          ) && !q.submitted;
        return {
          ...s,
          netMs: s.netMs + delta,
          session: {
            ...q,
            elapsedMs: q.elapsedMs + delta,
            promptMs:
              q.promptMs +
              (answering && q.recognitionMs === undefined ? delta : 0),
            typingMs:
              q.typingMs +
              (answering && q.recognitionMs !== undefined ? delta : 0),
          },
        };
      });
    };
    const t = setInterval(tick, 1000);
    const visible = () => {
      last = performance.now();
    };
    document.addEventListener("visibilitychange", visible);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [
    session?.id,
    session?.paused,
    session?.step,
    session?.mode,
    state.enrollment.paused,
    update,
  ]);
  useEffect(() => {
    if (!state.enrollment.settings.shortcuts) return;
    const key = (e: KeyboardEvent) => {
      if (
        e.isComposing ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        (e.target instanceof HTMLElement &&
          e.target.closest("input,textarea,select,[contenteditable=true]"))
      )
        return;
      if (e.key.toLowerCase() === "p") {
        e.preventDefault();
        update((s) =>
          s.session
            ? { ...s, session: { ...s.session, paused: !s.session.paused } }
            : s,
        );
      }
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [state.enrollment.settings.shortcuts, update]);
  function record(outcome: Outcome, source: "self" | "deterministic" = "self") {
    if (example)
      update((s) =>
        recordAttempt(s, example, outcome, crypto.randomUUID(), source),
      );
  }
  function next() {
    if (!session || !example) return;
    update((s) => {
      const q = s.session!;
      if (q.nextStep === "summary") return advanceUnit(s);
      if (q.nextStep === "discovery") {
        const next = activateExample(
          s,
          batch.filter((e) => e.cycle === q.cycle)[0] ?? example,
          "discovery",
        );
        return expose(
          next,
          batch.find((e) => e.id === next.session!.exampleId)!,
        );
      }
      if (q.nextStep === "transfer")
        return activateExample(s, chooseExample(s, batch, true), "transfer");
      return activateExample(s, example, q.nextStep ?? "recall");
    });
  }
  if (!session)
    return (
      <div className="mission-empty mission-stack">
        <h1>Une phrase à la fois</h1>
        <p>Commencez sans aide ; le parcours s’ajuste à vos réponses.</p>
        <Button
          tone="wine"
          onClick={() =>
            update((s) => ({
              ...s,
              session: createSession(s, units, "learn", crypto.randomUUID()),
            }))
          }
        >
          Commencer ma session
        </Button>
      </div>
    );
  if (session.mode === "assessment")
    return (
      <div className="mission-stack">
        <h2>Votre évaluation est en cours</h2>
        <Link href="/mission/results">
          Reprendre le test à la même question
        </Link>
      </div>
    );
  if (session.step === "summary" || !session.queue.length) {
    const attempts = state.attempts.filter(
        (a) => a.createdAt >= session.startedAt,
      ),
      good = attempts.filter((a) => a.outcome === "correct" && a.hints === 0);
    return (
      <div className="mission-session mission-stack">
        <p className="mission-kicker">Mini-bilan du bloc</p>
        <h1>
          {session.queue.length
            ? "Un passage de plus."
            : "Votre file est vide."}
        </h1>
        <p>
          {session.completed.length} unités parcourues · {good.length} réponses
          correctes sans aide sur{" "}
          {attempts.filter((a) => a.outcome !== "skipped").length} réponses
          évaluées.
        </p>
        <p>
          {Math.floor(session.elapsedMs / 60000)} min nettes. Les réponses
          libres sont auto-évaluées, pas corrigées par une IA.
        </p>
        <p className="mission-muted">
          Une file vide peut signifier que votre limite quotidienne est atteinte
          ou que les rangs suivants ne sont pas encore publiés. Aucune unité
          absente n’est validée.
        </p>
        <div className="mission-actions">
          <Link href="/mission">Adapter mon plan</Link>
          <Link href="/mission/review">Mes révisions</Link>
          <Link href="/mission/reading">Lire librement</Link>
          <Button
            onClick={() =>
              update((s) => ({
                ...s,
                session: createSession(s, units, "learn", crypto.randomUUID()),
              }))
            }
          >
            Bloc suivant
          </Button>
        </div>
      </div>
    );
  }
  return (
    <section ref={root} className="mission-session">
      <div className="mission-stack">
        <header className="mission-stack">
          <div className="mission-row">
            <span className="mission-kicker">
              Cycle {session.cycle} ·{" "}
              {session.mode === "review" ? "Révision" : "Session"} ·{" "}
              {session.cursor + 1}/{session.queue.length}
            </span>
            <div className="mission-actions">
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
              <Button
                aria-label="Basculer le plein écran"
                onClick={() => {
                  const operation = document.fullscreenElement
                    ? document.exitFullscreen()
                    : root.current?.requestFullscreen();
                  operation?.catch(() =>
                    setFullError(
                      "Le plein écran est indisponible dans ce navigateur.",
                    ),
                  );
                }}
              >
                Plein écran
              </Button>
            </div>
          </div>
          <progress
            aria-label="Progression du bloc"
            value={session.cursor}
            max={session.queue.length}
          />
          <p>{labels[session.step]}</p>
          <p className="mission-muted">
            {Math.floor(session.elapsedMs / 60000)} min nettes ·{" "}
            {session.full ? "Parcours complet" : "Parcours adaptatif"}
            {!session.fresh ? " · Contexte déjà rencontré" : ""}
          </p>
        </header>
        {fullError && <p role="status">{fullError}</p>}
        {session.elapsedMs >= state.enrollment.settings.minutes * 60000 && (
          <p className="mission-note">
            Vous avez atteint le temps prévu. Une pause est disponible ; votre
            place est conservée.
          </p>
        )}
        {session.paused || state.enrollment.paused ? (
          <div className="mission-empty">
            <h2>La lecture peut attendre.</h2>
            <p>Chronomètres suspendus. Reprenez à votre rythme.</p>
            {state.enrollment.paused && (
              <Link href="/mission">Réactiver le parcours</Link>
            )}
          </div>
        ) : loadError ? (
          <div role="alert">
            <p>{loadError}</p>
            <Button onClick={() => setRetry((n) => n + 1)}>
              Réessayer le chargement
            </Button>
          </div>
        ) : !example || !unit ? (
          <p role="status" className="mission-prompt">
            Préparation du contexte…
          </p>
        ) : (
          <>
            <motion.div
              key={`${session.exampleId}-${session.step}`}
              initial={
                reduced || state.enrollment.settings.reducedMotion
                  ? false
                  : { opacity: 0.7 }
              }
              animate={{ opacity: 1 }}
              transition={{ duration: 0.15 }}
            >
              {session.step === "discovery" ? (
                <div className="mission-stack">
                  <h2 lang="en">{unit.canonical}</h2>
                  {batch
                    .filter((e) => e.cycle === session.cycle)
                    .slice(0, 1)
                    .map((e) => (
                      <div key={e.id}>
                        <p className="mission-sentence" lang="en">
                          {e.en.split(e.target).map((p, i) => (
                            <span key={i}>
                              {i > 0 && <mark>{e.target}</mark>}
                              {p}
                            </span>
                          ))}
                        </p>
                        {((session.cycle === 1 &&
                          state.enrollment.settings.translation) ||
                          session.hints > 1) && (
                          <p className="mission-translation">{e.fr}</p>
                        )}
                      </div>
                    ))}
                  <Button
                    onClick={() =>
                      update((s) => ({
                        ...s,
                        session: { ...s.session!, hints: 2 },
                      }))
                    }
                  >
                    Afficher le sens et la traduction
                  </Button>
                  {session.hints > 1 && <p>{unit.fr}</p>}
                  <details>
                    <summary>Construction et piège à éviter</summary>
                    <p>{unit.construction}</p>
                    <p>{unit.notes}</p>
                  </details>
                  <Button
                    tone="wine"
                    onClick={() =>
                      update((s) => activateExample(s, example, "recall"))
                    }
                  >
                    Masquer et rappeler le sens
                  </Button>
                </div>
              ) : (
                <>
                  <div className="mission-prompt">
                    {session.step === "typing" ? (
                      <>
                        <p className="mission-sentence">{example.fr}</p>
                        <p className="mission-muted">
                          Reconstruisez la phrase anglaise rencontrée. La
                          ponctuation seule ne bloque pas.
                        </p>
                      </>
                    ) : session.step === "personal" ? (
                      <>
                        <p className="mission-sentence">
                          Écrivez une phrase personnelle avec{" "}
                          <span lang="en">{unit.canonical}</span>.
                        </p>
                        <p className="mission-muted">
                          Aucune phrase n’est transmise à un fournisseur.
                          Auto-évaluation guidée, sans correction grammaticale
                          automatique.
                        </p>
                      </>
                    ) : (
                      <p className="mission-sentence" lang="en">
                        {example.en}
                      </p>
                    )}
                  </div>
                  {session.step !== "feedback" && (
                    <div className="mission-stack">
                      {session.recognitionMs === undefined ? (
                        <Button
                          tone="wine"
                          onClick={() =>
                            update((s) => ({
                              ...s,
                              session: {
                                ...s.session!,
                                recognitionMs: s.session!.promptMs,
                              },
                            }))
                          }
                        >
                          J’ai identifié le sens — répondre
                        </Button>
                      ) : (
                        <>
                          <label>
                            {session.step === "typing" ||
                            session.step === "personal"
                              ? "Votre réponse en anglais"
                              : "Votre traduction en français"}
                            <textarea
                              data-testid="answer"
                              rows={3}
                              maxLength={2000}
                              lang={
                                session.step === "typing" ||
                                session.step === "personal"
                                  ? "en"
                                  : "fr"
                              }
                              value={session.draft}
                              onChange={(e) =>
                                update((s) => ({
                                  ...s,
                                  session: {
                                    ...s.session!,
                                    draft: e.target.value,
                                  },
                                }))
                              }
                              readOnly={session.submitted}
                              autoFocus
                            />
                          </label>
                          <p className="mission-muted">
                            Le temps déclaré de compréhension et le temps de
                            frappe sont mesurés séparément, hors pause et onglet
                            masqué.
                          </p>
                          {!session.submitted && (
                            <div className="mission-actions">
                              <Button
                                tone="wine"
                                disabled={!session.draft.trim() || !!error}
                                onClick={() => {
                                  if (session.step === "typing")
                                    record(
                                      typingMatches(session.draft, example.en)
                                        ? "correct"
                                        : "partial",
                                      "deterministic",
                                    );
                                  else
                                    update((s) => ({
                                      ...s,
                                      session: {
                                        ...s.session!,
                                        submitted: true,
                                      },
                                    }));
                                }}
                              >
                                Comparer ma réponse
                              </Button>
                              <Button
                                onClick={() =>
                                  update((s) => ({
                                    ...s,
                                    session: {
                                      ...s.session!,
                                      hints: s.session!.hints + 1,
                                    },
                                  }))
                                }
                              >
                                Demander de l’aide
                              </Button>
                            </div>
                          )}
                        </>
                      )}
                      {(session.submitted || session.hints > 0) && (
                        <div className="mission-feedback">
                          <p className="mission-kicker">
                            {session.step === "personal"
                              ? "Repères de construction"
                              : "Référence · d’autres formulations sont possibles"}
                          </p>
                          <p>
                            {session.step === "personal"
                              ? unit.construction
                              : example.fr}
                          </p>
                          {session.step === "personal" && <p>{unit.notes}</p>}
                          <p className="mission-muted">
                            {session.step === "personal"
                              ? "Vérifiez surtout la construction ciblée. En cas de doute, choisissez « Incertain », sans pénalité."
                              : "Conservez le sens et les nuances, sans chercher une traduction mot à mot. Vous évaluez vous-même votre réponse."}
                          </p>
                          {session.submitted && (
                            <div className="mission-actions">
                              <Button onClick={() => record("correct")}>
                                Sens juste
                              </Button>
                              <Button onClick={() => record("partial")}>
                                Partiellement juste
                              </Button>
                              <Button onClick={() => record("incorrect")}>
                                À retravailler
                              </Button>
                              <Button onClick={() => record("uncertain")}>
                                Incertain
                              </Button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                  {session.step === "feedback" && (
                    <div className="mission-feedback" role="status">
                      <p>
                        <strong>
                          {session.lastOutcome === "correct"
                            ? "Réponse enregistrée"
                            : session.lastOutcome === "skipped"
                              ? "Unité passée sans validation"
                              : session.lastOutcome === "uncertain"
                                ? "Réponse incertaine, aucune pénalité"
                                : "À revoir dans un autre contexte"}
                        </strong>
                      </p>
                      <p className="mission-translation">{example.fr}</p>
                      {session.exercise === "typing" && (
                        <p lang="en">Référence : {example.en}</p>
                      )}
                      <p>{unit.construction}</p>
                      <p className="mission-muted">
                        {session.exercise === "typing"
                          ? "Une différence de formulation peut être correcte : le comparateur vérifie la reconstruction, pas votre compréhension."
                          : unit.notes}
                      </p>
                      <Button tone="wine" onClick={next}>
                        Suivant
                      </Button>
                    </div>
                  )}
                </>
              )}
            </motion.div>
            <footer className="mission-session-footer">
              {session.step !== "feedback" && (
                <Button onClick={() => record("skipped")}>
                  Passer sans valider
                </Button>
              )}
              <Button
                aria-pressed={session.full}
                onClick={() =>
                  update((s) => ({
                    ...s,
                    session: { ...s.session!, full: !s.session!.full },
                  }))
                }
              >
                {session.full
                  ? "Revenir au parcours adaptatif"
                  : "Approfondir cette unité"}
              </Button>
              <Link href="/mission">Quitter et conserver ma place</Link>
            </footer>
          </>
        )}
      </div>
    </section>
  );
}
