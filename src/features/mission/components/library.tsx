"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useMission } from "./mission-provider";
import {
  categories,
  stageLabels,
  type Example,
  type Stage,
  type Unit,
} from "../domain/types";
import { normalize, unitProgress } from "../engine/progress";
import ngsl from "../content/ngsl-statistics.json";
import { getExamples } from "../storage/examples";
function UnitDetail({ unit }: { unit: Unit }) {
  const { state, units, update } = useMission(),
    [examples, setExamples] = useState<Example[]>([]),
    [error, setError] = useState("");
  const frequency = (
    ngsl.lemmas as Record<string, { sfiRank: number; perMillion: number }>
  )[unit.canonical];
  const saved = state.saved.find((s) => s.unitId === unit.id);
  useEffect(() => {
    let active = true;
    getExamples(unit.id)
      .then((e) => {
        if (active) {
          setExamples(e);
          update((s) => ({
            ...s,
            exposures: [
              ...s.exposures,
              ...e
                .filter((x) => !s.exposures.some((y) => y.exampleId === x.id))
                .map((x) => ({
                  unitId: x.unitId,
                  exampleId: x.id,
                  createdAt: new Date().toISOString(),
                })),
            ],
          }));
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [unit.id, update]);
  function save(note: string, favorite: boolean) {
    update((s) => ({
      ...s,
      saved: [
        ...s.saved.filter((x) => x.unitId !== unit.id),
        { unitId: unit.id, note, favorite },
      ],
    }));
  }
  return (
    <section className="mission-panel mission-stack" id="unit-detail">
      <header>
        <p className="mission-kicker">
          Fiche {unit.rank} · {unit.category}
        </p>
        <h2 lang="en">{unit.canonical}</h2>
        <p>{unit.fr}</p>
      </header>
      <p>{unit.construction}</p>
      {unit.irregular && <p lang="en">{unit.irregular}</p>}
      <p className="mission-note">{unit.notes}</p>
      {unit.related.length > 0 && (
        <div className="mission-stack">
          <h3>À distinguer</h3>
          <div className="mission-actions">
            {unit.related.map((id) => (
              <a key={id} href={`/mission/library?unit=${id}`}>
                {units.find((u) => u.id === id)?.canonical}
              </a>
            ))}
          </div>
          <Link href="/mission/grammar">Pratiquer les contrastes</Link>
        </div>
      )}
      {unit.prerequisites.length > 0 && (
        <div className="mission-stack">
          <h3>À revoir si nécessaire</h3>
          <div className="mission-actions">
            {unit.prerequisites.map((id) => (
              <a key={id} href={`/mission/library?unit=${id}`}>
                {units.find((u) => u.id === id)?.canonical}
              </a>
            ))}
          </div>
        </div>
      )}
      {unit.separability && (
        <p>
          Construction :{" "}
          {unit.separability === "separable"
            ? "transitive séparable (ou sans objet selon l’usage)"
            : unit.separability === "inseparable"
              ? "inséparable"
              : "intransitive"}
          . {unit.notes}
        </p>
      )}
      <p className="mission-muted">
        Registre {unit.register} · Niveau {unit.level}, estimation éditoriale ·
        Rang pédagogique, pas rang de fréquence ·{" "}
        {unit.reviewed
          ? "Revue éditoriale renseignée"
          : "Revue humaine non effectuée"}
      </p>
      <p className="mission-muted">
        {frequency
          ? `NGSL 1.2 : rang SFI du lemme ${frequency.sfiRank}, fréquence ajustée ${frequency.perMillion}/million. Ne mesure pas ce sens particulier.`
          : "Fréquence de cette unité non mesurée ; aucune fréquence inventée."}{" "}
        <a
          href="https://www.newgeneralservicelist.com/new-general-service-list"
          target="_blank"
          rel="noreferrer"
        >
          Browne, Culligan, Phillips · CC BY-SA 4.0
        </a>
      </p>
      <div className="mission-stack">
        {unit.senses.map((sense) => (
          <div key={sense.id}>
            <strong>{sense.fr}</strong>
            <p>{sense.construction}</p>
            <p className="mission-muted">
              {stageLabels[unitProgress(state, unit.id, sense.id).stage]} pour
              ce sens ·{" "}
              {
                unitProgress(state, unit.id, sense.id).successfulContextIds
                  .length
              }{" "}
              contextes réussis sans aide
            </p>
          </div>
        ))}
      </div>
      {error && <p role="alert">{error}</p>}
      {examples.map((e) => (
        <article key={e.id}>
          <p className="mission-muted">
            Cycle {e.cycle} · {e.context}
          </p>
          <p className="mission-sentence" lang="en">
            {e.en}
          </p>
          <p className="mission-translation">{e.fr}</p>
        </article>
      ))}
      <p className="mission-muted">
        L’ouverture de cette fiche marque ces exemples comme rencontrés. Leur
        relecture ne constitue pas un test inédit.
      </p>
      <Button
        aria-pressed={saved?.favorite ?? false}
        onClick={() => save(saved?.note ?? "", !saved?.favorite)}
      >
        {saved?.favorite ? "Retirer des favoris" : "Garder dans mes favoris"}
      </Button>
      <label htmlFor="unit-note">Votre carnet</label>
      <textarea
        id="unit-note"
        maxLength={2000}
        rows={3}
        value={saved?.note ?? ""}
        onChange={(e) => save(e.target.value, saved?.favorite ?? false)}
      />
    </section>
  );
}
export function UnitLibrary() {
  const { state, units } = useMission(),
    [query, setQuery] = useState(""),
    [category, setCategory] = useState(""),
    [stage, setStage] = useState(""),
    [tier, setTier] = useState(2000),
    [favorites, setFavorites] = useState(false),
    [selected, setSelected] = useState(""),
    [page, setPage] = useState(0);
  useEffect(() => {
    const id = new URLSearchParams(location.search).get("unit");
    if (id) Promise.resolve().then(() => setSelected(id));
  }, []);
  const filtered = units.filter(
      (u) =>
        (!query ||
          normalize(`${u.canonical} ${u.fr}`).includes(normalize(query))) &&
        (!category || u.category === category) &&
        (!stage || unitProgress(state, u.id).stage === stage) &&
        u.rank <= tier &&
        (!favorites ||
          state.saved.some((s) => s.unitId === u.id && s.favorite)),
    ),
    unit = units.find((u) => u.id === selected);
  const pageCount = Math.max(1, Math.ceil(filtered.length / 25)),
    shownPage = Math.min(page, pageCount - 1);
  return (
    <div className="mission-stack">
      <header className="mission-head">
        <p className="mission-kicker">
          Corpus Mission · {units.length} unités disponibles
        </p>
        <h1>Le référentiel</h1>
        <p>
          Une forme, ses sens, ses constructions. Les paliers restent
          strictement cumulatifs.
        </p>
      </header>
      <div className="mission-fields">
        <label>
          Rechercher en anglais ou français
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
          />
        </label>
        <label>
          Catégorie
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(0);
            }}
          >
            <option value="">Toutes</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          État
          <select value={stage} onChange={(e) => setStage(e.target.value)}>
            <option value="">Tous les états</option>
            {Object.entries(stageLabels).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Palier
          <select value={tier} onChange={(e) => setTier(+e.target.value)}>
            {[400, 1000, 2000].map((t) => (
              <option key={t} value={t}>
                Rangs 1–{t}
              </option>
            ))}
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={favorites}
            onChange={(e) => setFavorites(e.target.checked)}
          />
          Favoris uniquement
        </label>
      </div>
      <p role="status">{filtered.length} résultats</p>
      <div>
        {filtered.slice(shownPage * 25, (shownPage + 1) * 25).map((u) => (
          <div key={u.id} className="mission-row">
            <div>
              <strong lang="en">{u.canonical}</strong>
              <p>{u.fr}</p>
              <small>
                {u.category} ·{" "}
                {stageLabels[unitProgress(state, u.id).stage as Stage]}
              </small>
            </div>
            <Button
              aria-expanded={selected === u.id}
              onClick={() => {
                setSelected(u.id);
                history.replaceState(null, "", `?unit=${u.id}`);
                setTimeout(
                  () =>
                    document.getElementById("unit-detail")?.scrollIntoView({
                      behavior: state.enrollment.settings.reducedMotion
                        ? "instant"
                        : "smooth",
                    }),
                  0,
                );
              }}
            >
              Ouvrir la fiche {u.rank}
            </Button>
          </div>
        ))}
      </div>
      {!filtered.length && <p>Aucune unité ne correspond à ces filtres.</p>}
      <div className="mission-actions">
        <Button
          disabled={shownPage === 0}
          onClick={() => setPage(shownPage - 1)}
        >
          Précédent
        </Button>
        <span>
          Page {shownPage + 1}/{pageCount}
        </span>
        <Button
          disabled={shownPage + 1 >= pageCount}
          onClick={() => setPage(shownPage + 1)}
        >
          Suivant
        </Button>
      </div>
      {unit && <UnitDetail key={unit.id} unit={unit} />}
    </div>
  );
}
