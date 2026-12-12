import type { Example } from "../domain/types";
import { cacheExamples, readExamples } from "./local";
const memory = new Map<string, Example[]>();
export async function getExamples(id: string): Promise<Example[]> {
  if (memory.has(id)) return memory.get(id)!;
  const local = await readExamples(id).catch(() => null);
  if (local) {
    memory.set(id, local);
    return local;
  }
  const r = await fetch(`/mission/content/${encodeURIComponent(id)}`);
  if (!r.ok)
    throw new Error(
      "Impossible de charger ce lot. Reconnectez-vous puis réessayez.",
    );
  const data: unknown = await r.json();
  if (
    !Array.isArray(data) ||
    data.length < 6 ||
    data.some(
      (e) =>
        typeof e.en !== "string" || typeof e.fr !== "string" || e.unitId !== id,
    )
  )
    throw new Error("Lot de contenu invalide.");
  memory.set(id, data);
  await cacheExamples(id, data).catch(() => {});
  return data;
}
