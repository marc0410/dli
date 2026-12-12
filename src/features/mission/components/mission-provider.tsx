"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { MissionState, Unit } from "../domain/types";
import { initialState } from "../engine/session";
import {
  downloadJSON,
  loadMission,
  recoveryExport,
  saveMission,
  validateImport,
} from "../storage/local";
interface Context {
  state: MissionState;
  units: Unit[];
  update: (fn: (state: MissionState) => MissionState) => void;
  flush: () => Promise<void>;
  error: string;
}
const MissionContext = createContext<Context | null>(null);
export function useMission() {
  const c = useContext(MissionContext);
  if (!c) throw new Error("Mission provider missing");
  return c;
}
export function MissionProvider({
  units,
  children,
}: {
  units: Unit[];
  children: ReactNode;
}) {
  const [state, setState] = useState<MissionState | null>(null),
    [error, setError] = useState(""),
    [status, setStatus] = useState("Chargement de la progression…");
  const current = useRef<MissionState | null>(null),
    chain = useRef(Promise.resolve()),
    failed = useRef(false);
  useEffect(() => {
    let active = true;
    loadMission()
      .then((saved) => {
        if (active) {
          current.current = saved
            ? validateImport(saved, units)
            : initialState();
          setState(current.current);
          setStatus("Progression locale prête");
        }
      })
      .catch((e) => {
        if (active) {
          setError(String(e.message));
          setStatus("Stockage indisponible");
        }
      });
    return () => {
      active = false;
    };
  }, [units]);
  const update = useCallback((fn: (s: MissionState) => MissionState) => {
    if (!current.current || failed.current) return;
    const changed = fn(current.current);
    if (changed === current.current) return;
    const next = { ...changed, revision: current.current.revision + 1 };
    current.current = next;
    setState(next);
    setStatus("Sauvegarde…");
    chain.current = chain.current
      .then(() => saveMission(next))
      .then(() => {
        if (current.current?.revision === next.revision)
          setStatus("Enregistré sur cet appareil");
      })
      .catch((e) => {
        failed.current = true;
        setError(e.message);
        setStatus("Sauvegarde en échec");
      });
  }, []);
  const flush = useCallback(() => chain.current, []);
  if (!state)
    return (
      <div className="mission-shell mission-stack">
        <p role="status">{status}</p>
        {error && (
          <>
            <p role="alert">{error}</p>
            <button className="button" onClick={() => location.reload()}>
              Réessayer
            </button>
            <button
              className="button secondary"
              onClick={() => {
                void recoveryExport()
                  .then((v) => downloadJSON(v, "dli-mission-recovery.json"))
                  .catch(() =>
                    setError(
                      "La récupération est indisponible. Les données existantes sont conservées.",
                    ),
                  );
              }}
            >
              Exporter le dernier instantané
            </button>
            <button
              className="button secondary"
              onClick={() => {
                const s = initialState();
                current.current = s;
                setState(s);
                failed.current = true;
                setError(
                  "Mode temporaire sans sauvegarde. Exportez avant de fermer.",
                );
              }}
            >
              Ouvrir en lecture seule
            </button>
          </>
        )}
      </div>
    );
  return (
    <MissionContext value={{ state, units, update, flush, error }}>
      <div
        className={`mission-root ${state.enrollment.settings.theme === "dark" ? "mission-dark" : ""}`}
        data-reduced-motion={state.enrollment.settings.reducedMotion}
        style={
          {
            "--mission-font": `${state.enrollment.settings.fontSize}px`,
            "--mission-leading": state.enrollment.settings.lineHeight,
          } as React.CSSProperties
        }
      >
        {error && (
          <aside className="mission-alert" role="alert">
            {error}{" "}
            <button onClick={() => downloadJSON(current.current)}>
              Exporter la progression actuelle
            </button>{" "}
            <button onClick={() => location.reload()}>Recharger</button>
          </aside>
        )}
        {children}
        <p className="mission-save-status" aria-live="off">
          {status} · Aucun compte requis
        </p>
      </div>
    </MissionContext>
  );
}
