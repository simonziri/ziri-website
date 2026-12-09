import { getTrainingVideo } from "@/data/training-videos";

/*
 * Persönliche Videos für Kunden/Interessenten (Simon 25.11.): Simon nimmt in
 * Riverside auf, Claude schneidet, lädt das MP4 in den öffentlichen Blob-Store
 * (zufälliger Pfad) und trägt es hier ein. Seite: /v/<id>, noindex, nirgends
 * verlinkt, nicht in der Sitemap. Die ID ist zufällig, damit niemand Links
 * erraten kann.
 *
 * Zuschau-Messung wie beim Training (lib/watch-tracking.ts), Slug "v-<id>",
 * Auswertung unter /watch-stats?v=v-<id>.
 */

export type ClientVideo = {
  /** Firma, nur für uns (Dashboard-Liste) */
  client: string;
  /** Seitentitel und H1 */
  title: string;
  /** ein Satz unter der H1 */
  intro: string;
  /** "Recorded for …" */
  recordedFor: string;
  recordedOn: string;
  src: string;
  poster?: string;
  /** [Sekunde, Kapitelname], horizontal unter dem Video */
  chapters: readonly (readonly [number, string])[];
};

export const CLIENT_VIDEOS: Record<string, ClientVideo> = {
  // Beispiel (Simon 25.11.): Seiten-Review für Aiuta, aufgenommen 7.11. (Riverside "Edit - Simon")
  k7q2m9xa: {
    client: "Aiuta",
    title: "Website review: aiuta.com",
    intro:
      "What I'd look at first on your homepage: the hero, the page names, proof and the fit question.",
    recordedFor: "Alexis",
    recordedOn: "2026-11-07",
    src: "https://9xflaiothtexmvn1.public.blob.vercel-storage.com/client-videos/k7q2m9xa/aiuta-review-qxVZ3xB00HU7d8SuKSyY4BuSYsbofz.mp4",
    poster: "https://9xflaiothtexmvn1.public.blob.vercel-storage.com/client-videos/k7q2m9xa/poster-qcgGhtnwptz92yW2by8rkw4uYFvRkr.jpg",
    // Kapitel aus dem Transkript (assets/client-videos/aiuta/aiuta-review.txt im Lead-Magnet-Ordner)
    chapters: [
      [0, "Intro"],
      [45, "Hero video and cookie banner"],
      [164, "Headline and subline"],
      [297, "Page names"],
      [354, "News section and logos"],
      [476, "Proof with real numbers"],
      [561, "Product sections"],
      [679, "Integration logos"],
      [783, "The try-it funnel"],
      [892, "Calling out fit"],
      [1015, "Wrap-up"],
    ],
  },
  // Propeller (Scott Hild), aufgenommen 3.12., ungeschnitten (Riverside Magic Episode, Simon 4.12.)
  xg3n4oaq: {
    client: "Propeller",
    title: "Website review: propeller.com",
    intro:
      "A positioning and messaging look at your homepage: the headline, the so-what chain, proof and next steps.",
    recordedFor: "Scott",
    recordedOn: "2026-12-03",
    src: "https://9xflaiothtexmvn1.public.blob.vercel-storage.com/client-videos/xg3n4oaq/propeller-review-ZwTgZzw4r7E9LOXevJ0OIUKw2TTx8m.mp4",
    poster: "https://9xflaiothtexmvn1.public.blob.vercel-storage.com/client-videos/xg3n4oaq/poster-Mezgk3PITzHhsEeajpUAT02mWHBJnm.jpg",
    // Kapitel aus dem Transkript (assets/client-videos/propeller/propeller-review.txt im Lead-Magnet-Ordner)
    chapters: [
      [0, "Intro"],
      [53, "The headline"],
      [217, "The so-what chain"],
      [291, "What buyers say in sales calls"],
      [353, "Why Propeller, in more depth"],
      [454, "Leading with one service"],
      [533, "CTAs"],
      [569, "Logos and case studies"],
      [634, "Service page headlines"],
      [672, "Wrap-up"],
    ],
  },
  // ACP (Christopher Williams), aufgenommen 11.11., geschnitten wie das Webinar (edit/client-acp im Lead-Magnet-Ordner)
  otgupv6n: {
    client: "ACP",
    title: "Website review: acp.com",
    intro:
      "Ideas for your homepage and quote page: the headline, leading with one product, proof and consistent numbers.",
    recordedFor: "Chris",
    recordedOn: "2026-11-11",
    src: "https://9xflaiothtexmvn1.public.blob.vercel-storage.com/client-videos/otgupv6n/acp-review-3QpEruFpX35ho8GsbyFIxKqJlyovRY.mp4",
    poster: "https://9xflaiothtexmvn1.public.blob.vercel-storage.com/client-videos/otgupv6n/poster-hON3cxx4Qsxl9epzpY0MxJwdEl2UiG.jpg",
    // Kapitel aus dem Transkript (assets/client-videos/acp/acp-review.txt im Lead-Magnet-Ordner)
    chapters: [
      [0, "Intro"],
      [49, "The headline"],
      [92, "Leading with one product"],
      [184, "Hero and design"],
      [221, "The quote page"],
      [293, "Reliability numbers as proof"],
      [343, "Contract terms"],
      [385, "Consistent numbers"],
      [434, "Wrap-up"],
    ],
  },
  // Flagstar (James Roy), aufgenommen 9.12., geschnitten wie das Webinar (edit/flagstar-audit im Lead-Magnet-Ordner).
  // Läuft eingebettet auf simonziri.com/audit/flagstar-r8qt (neue Seite), meldet an /api/watch mit Slug v-ebl0w05h.
  ebl0w05h: {
    client: "Flagstar",
    title: "Website audit: flagstar.com",
    intro:
      "What AI tells people who compare checking accounts, the offer, and how we think through CRO on Ready Checking.",
    recordedFor: "James",
    recordedOn: "2026-12-09",
    src: "https://9xflaiothtexmvn1.public.blob.vercel-storage.com/client-videos/ebl0w05h/flagstar-walkthrough-FmEh2ipikKW5bX2sDoHK7ubPh2kJw8.mp4",
    poster: "https://9xflaiothtexmvn1.public.blob.vercel-storage.com/client-videos/ebl0w05h/poster-sJNjupBPuYx91alQ4lUxoNFnNAf8Fy.jpg",
    chapters: [
      [0, "Intro"],
      [127, "What AI tells people who compare"],
      [289, "The offer"],
      [440, "How we think through CRO"],
      [824, "Wrap-up"],
    ],
  },
};

export const getClientVideo = (id: string) => CLIENT_VIDEOS[id];

export const clientWatchSlug = (id: string) => `v-${id}`;

/** Alle Videos, die /api/watch annimmt und /watch-stats auswertet */
/** Thank-you-Seite: nur Kalender-Klicks, kein Video (Simon 25.11.) */
export const THANKS_CALENDAR_SLUG = "thanks-calendar";

export function getWatchVideo(slug: string):
  | {
      label: string;
      chapters: readonly (readonly [number, string])[];
      hasPitch: boolean;
      kind: "video" | "calendar";
    }
  | undefined {
  if (slug === THANKS_CALENDAR_SLUG)
    return { label: "Thank-you page calendar", chapters: [], hasPitch: false, kind: "calendar" };
  const training = getTrainingVideo(slug);
  if (training) return { label: "CRO training", chapters: training.chapters, hasPitch: true, kind: "video" };
  if (slug.startsWith("v-")) {
    const v = getClientVideo(slug.slice(2));
    if (v) return { label: `${v.client} video`, chapters: v.chapters, hasPitch: false, kind: "video" };
  }
  return undefined;
}

export const WATCH_SLUGS = [
  "cro-for-high-ticket-b2b",
  THANKS_CALENDAR_SLUG,
  ...Object.keys(CLIENT_VIDEOS).map(clientWatchSlug),
];
