import type { Metadata } from "next";
import { UmzugPage } from "../website-umzug/umzug-page";

/*
 * /scale-up-nrw (Simon 07.12.): Website-Umzug-Seite mit Cal.com-Kalender
 * (Gratis-Audit, provisorisch) statt Formular-Hero, ohne Ablauf, FAQ und
 * Footer-CTA. noindex, nicht in sitemap.ts. Privacy Policy Abschnitt 4b.
 */
export const metadata: Metadata = {
  title: "Kostenloser Website-Audit | ZIRI",
  description:
    "Buch dir einen Termin für deinen kostenlosen Website-Audit mit Simon Ziri.",
  robots: { index: false, follow: false },
};

export default function ScaleUpNrwPage() {
  return <UmzugPage variant="scale-up-nrw" />;
}
