import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./legacy.css";
import { IconsaxRegistry } from "@/components/iconsax-registry";

export const metadata: Metadata = {
  title: "DLI — Deep Literary Immersion",
  description: "Lisez, écoutez et apprenez l’anglais à travers les lettres, les romans et les grandes correspondances.",
  icons: { icon: "/legacy/assets/icon.svg" },
  themeColor: "#fcfaf7"
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="fr"><body><IconsaxRegistry />{children}</body></html>;
}
