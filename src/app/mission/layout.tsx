import type { ReactNode } from "react";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { units } from "@/features/mission/content/catalogue";
import { MissionProvider } from "@/features/mission/components/mission-provider";
import { MissionNav } from "@/features/mission/components/navigation";
import "./mission.css";
export const metadata: Metadata = {
  title: "Mission 2000 · DLI",
  description:
    "Atelier de compréhension écrite anglaise, rappel actif et révisions espacées.",
};
export default function MissionLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip" href="#mission-main">
        Aller au contenu
      </a>
      <SiteHeader area="mission" />
      <MissionProvider units={units}>
        <MissionNav />
        <main id="mission-main" className="mission-shell" tabIndex={-1}>
          {children}
        </main>
      </MissionProvider>
    </>
  );
}
