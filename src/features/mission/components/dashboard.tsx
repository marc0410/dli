"use client";
import Link from "next/link";
import { OfflinePreparation } from "./offline";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useMission } from "./mission-provider";
import { calendarDay, dayPlan } from "../engine/scheduler";
import { createSession } from "../engine/session";
import { dueUnits, unitProgress } from "../engine/progress";
import { downloadJSON, validateImport } from "../storage/local";
import type { MissionState, Settings } from "../domain/types";
export function MissionDashboard() {
  const { state, units, update, flush, error } = useMission(),
    router = useRouter(),
    [notice, setNotice] = useState(""),
    [incoming, setIncoming] = useState<MissionState | null>(null);
  const plan = dayPlan(state.enrollment.day),
    settings = state.enrollment.settings,
    progress = units.map((u) => unitProgress(state, u.id));
  const recognized = progress.filter((p) =>
      ["recognized", "automatic", "retained"].includes(p.stage),
    ).length,
    retained = progress.filter((p) => p.stage === "retained").length;
  const due = dueUnits(
      state,
      units.map((u) => u.id),
    ).length,
    available = units.filter(
      (u) => u.rank >= plan.from && u.rank <= plan.to,
    ).length;
  function setting<K extends keyof Settings>(key: K, value: Settings[K]) {
    update((s) => ({
      ...s,
      enrollment: {
        ...s.enrollment,
        settings: { ...s.enrollment.settings, [key]: value },
      },
    }));
  }
  async function start() {
    if (!state.session || state.session.step === "summary")
      update((s) => ({
        ...s,
        session: createSession(s, units, "learn", crypto.randomUUID()),
      }));
    await flush();
    router.push("/mission/session");
  }
  return (
    <div className="mission-stack">
      <header className="mission-head">
        <p className="mission-kicker">
          L’atelier de compréhension écrite · 21 jours
        </p>
        <h1>Mission 2000</h1>
        <p>Lire une phrase nouvelle. En saisir le sens. Le retrouver demain.</p>
      </header>
      <div className="mission-split">
        <section className="mission-stack">
          <p className="mission-kicker">
            Cycle {plan.cycle} ·{" "}
            {
              ["Assimilation", "Consolidation", "Automatisation"][
                plan.cycle - 1
              ]
            }{" "}
            · Jour {plan.cycleDay}/7
          </p>
          <h2>Votre prochain passage</h2>
          <p>
            Rangs {plan.from}–{plan.to} · {available} unités disponibles sur{" "}
            {plan.volume} prévues.
          </p>
          <div className="mission-actions">
            <Button
              tone="wine"
              disabled={!!error || state.enrollment.paused}
              onClick={() => void start()}
            >
              {state.session && state.session.step !== "summary"
                ? "Reprendre exactement"
                : "Commencer un bloc"}
            </Button>
            <Link href="/mission/results?test=diagnostic">
              Faire le diagnostic rapide
            </Link>
          </div>
          <p className="mission-muted">
            Blocs de {settings.block}, limités à {settings.dailyLimit} unités
            par jour. À 60 s par unité, le jour 1 demande 6 h 40, hors pauses et
            révisions. Vous pouvez étaler le travail.
          </p>
        </section>
        <aside className="mission-panel mission-stack">
          <h3>Un rythme qui tient</h3>
          <label>
            Temps disponible aujourd’hui
            <select
              value={settings.minutes}
              onChange={(e) => setting("minutes", Number(e.target.value))}
            >
              {[10, 15, 25, 45, 60, 120, 240, 400].map((n) => (
                <option key={n} value={n}>
                  {n} minutes
                </option>
              ))}
            </select>
          </label>
          <p className="mission-muted">
            Un rappel de pause après ce temps net ; aucune obligation de
            vitesse. Les jours manqués restent à rattraper.
          </p>
          <Link href="/mission/review">{due} unités à réviser</Link>
        </aside>
      </div>
      <div className="mission-statistics">
        <div>
          <strong>{progress.filter((p) => p.stage !== "unseen").length}</strong>
          <span>unités rencontrées / {units.length}</span>
        </div>
        <div>
          <strong>{recognized}</strong>
          <span>reconnues sans aide / {units.length}</span>
        </div>
        <div>
          <strong>{retained}</strong>
          <span>retenues à J+7 / {units.length}</span>
        </div>
        <div>
          <strong>{Math.floor(state.netMs / 60000)} min</strong>
          <span>temps net de session</span>
        </div>
      </div>
      <div className="mission-split">
        <section className="mission-stack">
          <h2>Trois passages, les mêmes unités</h2>
          <p className="mission-muted">
            Début local : {state.enrollment.startDate} · jour calendaire{" "}
            {calendarDay(state.enrollment.startDate)}. Jour de travail choisi :{" "}
            {state.enrollment.day}. Un changement de jour ne valide aucun
            acquis.
          </p>
          {[1, 2, 3].map((c) => (
            <div key={c} className="mission-stack">
              <p>
                Cycle {c} · {["Découvrir", "Consolider", "Automatiser"][c - 1]}
              </p>
              <div className="mission-timeline">
                {Array.from({ length: 7 }, (_, i) => i + 1 + (c - 1) * 7).map(
                  (d) => (
                    <button
                      key={d}
                      className={
                        state.completedDays.includes(d) ? "completed" : ""
                      }
                      aria-pressed={d === state.enrollment.day}
                      onClick={() => {
                        update((s) => ({
                          ...s,
                          enrollment: { ...s.enrollment, day: d },
                        }));
                        setNotice(
                          `Jour ${d} sélectionné. La session en cours conserve son jour ; terminez-la avant un nouveau bloc.`,
                        );
                      }}
                    >
                      J{d}
                      <small>{dayPlan(d).volume} prévues</small>
                    </button>
                  ),
                )}
              </div>
            </div>
          ))}
          <Button
            onClick={() =>
              update((s) => ({
                ...s,
                enrollment: { ...s.enrollment, paused: !s.enrollment.paused },
              }))
            }
          >
            {state.enrollment.paused
              ? "Reprendre le calendrier"
              : "Mettre le parcours en pause"}
          </Button>
        </section>
        <aside className="mission-stack mission-panel">
          <h3>Un référentiel en construction</h3>
          <p>
            {units.length} unités publiées · {units.length * 6} exemples
            d’apprentissage. Les paliers 400, 1000 et 2000 sont des objectifs
            éditoriaux.
          </p>
          {[400, 1000, 2000].map((n) => (
            <div key={n}>
              <p>
                {units.filter((u) => u.rank <= n).length} / {n} unités
                disponibles
              </p>
              <progress
                aria-label={`Contenu publié pour le palier ${n}`}
                value={units.filter((u) => u.rank <= n).length}
                max={n}
              />
            </div>
          ))}
          <p className="mission-muted">
            Contenu original, revue humaine non effectuée. Aucun niveau CECRL
            certifié ni taux de couverture universel revendiqué. 6 000 passages
            prévus à terme, et non 6 000 unités différentes.
          </p>
          <Link href="/mission/reading">Lire un texte cumulatif</Link>
          <a href="/fiction">Ouvrir The Essential 1000, le roman historique</a>
        </aside>
      </div>
      <details>
        <summary>Réglages de lecture et de charge</summary>
        <div className="mission-fields">
          <label>
            Taille de lecture
            <input
              type="range"
              min="20"
              max="44"
              value={settings.fontSize}
              onChange={(e) => setting("fontSize", +e.target.value)}
            />
          </label>
          <label>
            Interligne
            <input
              type="range"
              min="1.2"
              max="2.2"
              step=".1"
              value={settings.lineHeight}
              onChange={(e) => setting("lineHeight", +e.target.value)}
            />
          </label>
          <label>
            Thème
            <select
              value={settings.theme}
              onChange={(e) =>
                setting("theme", e.target.value as "light" | "dark")
              }
            >
              <option value="light">Papier</option>
              <option value="dark">Nuit</option>
            </select>
          </label>
          <label>
            Taille du bloc
            <select
              value={settings.block}
              onChange={(e) => setting("block", +e.target.value as 25 | 50)}
            >
              <option>25</option>
              <option>50</option>
            </select>
          </label>
          <div>
            <label htmlFor="daily-limit">Limite quotidienne</label>
            <select
              id="daily-limit"
              value={settings.dailyLimit}
              onChange={(e) => setting("dailyLimit", +e.target.value)}
            >
              {[10, 25, 50, 100, 200, 400].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </div>
          <label>
            Contextes pour « reconnue »
            <select
              value={settings.recognizedContexts}
              onChange={(e) => setting("recognizedContexts", +e.target.value)}
            >
              {[2, 3, 4].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label>
            Contextes pour « automatique »
            <select
              value={settings.automaticContexts}
              onChange={(e) => setting("automaticContexts", +e.target.value)}
            >
              {[3, 4, 5, 6].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label>
            <input
              type="checkbox"
              checked={settings.full}
              onChange={(e) => setting("full", e.target.checked)}
            />
            Parcours complet, avec reconstruction et phrase personnelle
          </label>
          <label>
            <input
              type="checkbox"
              checked={settings.translation}
              onChange={(e) => setting("translation", e.target.checked)}
            />
            Traduction visible à la découverte au cycle 1
          </label>
          <label>
            <input
              type="checkbox"
              checked={settings.reducedMotion}
              onChange={(e) => setting("reducedMotion", e.target.checked)}
            />
            Réduire les animations
          </label>
          <label>
            <input
              type="checkbox"
              checked={settings.shortcuts}
              onChange={(e) => setting("shortcuts", e.target.checked)}
            />
            Raccourcis hors saisie : P pour pause
          </label>
        </div>
      </details>
      <details>
        <summary>Travailler hors ligne</summary>
        <OfflinePreparation />
      </details>
      <details>
        <summary>Sauvegarde locale et import</summary>
        <div className="mission-stack">
          <p>
            Vos réponses restent sur cet appareil. Exportez une copie avant de
            changer de navigateur. L’import fusionne l’historique ; les réglages
            et la session importés remplacent ceux de la mission.
          </p>
          <Button onClick={() => downloadJSON(state)}>
            Exporter ma progression
          </Button>
          <label>
            Choisir une sauvegarde JSON
            <input
              type="file"
              accept="application/json,.json"
              onChange={async (e) => {
                try {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  if (f.size > 20_000_000)
                    throw new Error("Fichier trop volumineux (20 Mo maximum).");
                  setIncoming(
                    validateImport(JSON.parse(await f.text()), units),
                  );
                  setNotice(
                    "Sauvegarde vérifiée. Vérifiez le résumé avant de fusionner.",
                  );
                } catch (e) {
                  setNotice(e instanceof Error ? e.message : "Import invalide");
                  setIncoming(null);
                }
              }}
            />
          </label>
          {incoming && (
            <div>
              <p>
                {incoming.attempts.length} tentatives · jour{" "}
                {incoming.enrollment.day} · {incoming.saved.length} notes.
              </p>
              <Button
                onClick={() => {
                  update((s) => {
                    const merge = <T,>(
                      a: T[],
                      b: T[],
                      key: (x: T) => string,
                    ) => [
                      ...new Map([...b, ...a].map((x) => [key(x), x])).values(),
                    ];
                    return {
                      ...incoming,
                      attempts: merge(
                        s.attempts,
                        incoming.attempts,
                        (a) => a.id,
                      ).sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
                      exposures: merge(
                        s.exposures,
                        incoming.exposures,
                        (a) => a.exampleId,
                      ),
                      saved: merge(s.saved, incoming.saved, (a) => a.unitId),
                      assessments: merge(
                        s.assessments,
                        incoming.assessments,
                        (a) => a.id,
                      ),
                      netMs: Math.max(s.netMs, incoming.netMs),
                      completedDays: [
                        ...new Set([
                          ...s.completedDays,
                          ...incoming.completedDays,
                        ]),
                      ],
                    };
                  });
                  setIncoming(null);
                  setNotice("Sauvegarde fusionnée.");
                }}
              >
                Fusionner et reprendre la session importée
              </Button>
            </div>
          )}
        </div>
      </details>
      <p role="status">{notice}</p>
    </div>
  );
}
