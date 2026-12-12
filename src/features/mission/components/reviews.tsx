"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useMission } from "./mission-provider";
import { dueUnits, errorMemory, unitProgress } from "../engine/progress";
import { createSession } from "../engine/session";
export function ReviewQueue() {
  const { state, units, update, flush } = useMission(),
    router = useRouter(),
    due = dueUnits(
      state,
      units.map((u) => u.id),
    ),
    errors = errorMemory(state);
  return (
    <div className="mission-stack">
      <header className="mission-head">
        <p className="mission-kicker">
          Rappels espacés · mémoire personnelle des erreurs
        </p>
        <h1>Ce qui mérite de revenir</h1>
        <p>
          Échéances indicatives : 10 minutes, J+1, J+3, J+7, puis J+14. Une
          seule échéance active par unité ; une révision ne compte pas comme une
          nouvelle unité.
        </p>
      </header>
      <p>
        {due.length} unités à échéance. Limite quotidienne :{" "}
        {state.enrollment.settings.dailyLimit} unités.
      </p>
      <div className="mission-actions">
        <Button
          tone="wine"
          disabled={!due.length}
          onClick={async () => {
            if (state.session && state.session.step !== "summary") {
              router.push("/mission/session");
              return;
            }
            update((s) => ({
              ...s,
              session: createSession(s, units, "review", crypto.randomUUID()),
            }));
            await flush();
            router.push("/mission/session");
          }}
        >
          {state.session && state.session.step !== "summary"
            ? "Terminer la session en cours"
            : "Commencer les révisions dues"}
        </Button>
        <Link href="/mission">Ajuster la charge</Link>
      </div>
      {!due.length && (
        <p className="mission-empty">
          Aucune révision due pour le moment. La prochaine échéance apparaîtra
          après un rappel.
        </p>
      )}
      {units
        .filter((u) => unitProgress(state, u.id).dueAt)
        .map((u) => (
          <div key={u.id} className="mission-row">
            <Link href={`/mission/library?unit=${u.id}`} lang="en">
              {u.canonical}
            </Link>
            <span>
              {due.includes(u.id)
                ? "À revoir maintenant"
                : new Date(unitProgress(state, u.id).dueAt!).toLocaleString(
                    "fr-FR",
                  )}
            </span>
          </div>
        ))}
      <section className="mission-panel mission-stack">
        <h2>Vos difficultés récurrentes</h2>
        <p>
          Les erreurs restent dans l’historique. Les unités fragiles rejoignent
          le rattrapage et leurs échéances reviennent plus tôt. Une réponse
          incertaine ne diminue pas la confiance.
        </p>
        {!errors.length && <p>Pas encore d’erreur enregistrée.</p>}
        {errors.map((e) => (
          <div className="mission-row" key={`${e.unitId}-${e.last.senseId}`}>
            <div>
              <Link href={`/mission/library?unit=${e.unitId}`}>
                {units.find((u) => u.id === e.unitId)?.canonical}
              </Link>
              <p>
                {e.count} réponse(s) à retravailler · {e.last.exercise}
              </p>
              <p className="mission-muted">
                Dernière réponse : {e.last.answer || "sans réponse"}
              </p>
            </div>
            <span>
              {new Date(e.last.createdAt).toLocaleDateString("fr-FR")}
            </span>
          </div>
        ))}
      </section>
    </div>
  );
}
