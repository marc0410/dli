"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useMission } from "./mission-provider";
import { getExamples } from "../storage/examples";
export function OfflinePreparation() {
  const { units } = useMission(),
    [status, setStatus] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <div className="mission-stack">
      <p>
        Préparez les pages et les exemples publiés pour travailler sans
        connexion. Les données restent sur cet appareil.
      </p>
      <Button
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            if (!("serviceWorker" in navigator))
              throw new Error(
                "Ce navigateur ne permet pas la préparation hors ligne.",
              );
            const registration = await navigator.serviceWorker.register(
              "/mission/sw.js",
              { scope: "/mission" },
            );
            await new Promise<void>((resolve, reject) => {
              const worker =
                registration.installing ??
                registration.waiting ??
                registration.active;
              if (!worker)
                return reject(new Error("Installation indisponible"));
              if (worker.state === "activated") return resolve();
              const timer = setTimeout(
                () =>
                  reject(
                    new Error(
                      "Préparation trop longue. Réessayez avec une connexion stable.",
                    ),
                  ),
                60000,
              );
              worker.addEventListener("statechange", () => {
                if (worker.state === "activated") {
                  clearTimeout(timer);
                  resolve();
                }
                if (worker.state === "redundant") {
                  clearTimeout(timer);
                  reject(new Error("Échec de préparation des pages."));
                }
              });
            });
            for (let i = 0; i < units.length; i++) {
              setStatus(`Exemples préparés : ${i}/${units.length}`);
              await getExamples(units[i].id);
            }
            setStatus(
              `${units.length} unités et les pages Mission sont prêtes hors ligne. Rechargez une fois pour activer le cache.`,
            );
          } catch (e) {
            setStatus(
              e instanceof Error ? e.message : "Préparation impossible",
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        Préparer la mission hors ligne
      </Button>
      <p role="status">{status}</p>
    </div>
  );
}
