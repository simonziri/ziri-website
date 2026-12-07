"use client";

import { useEffect, useRef } from "react";
import { AUDIT_CAL_LINK } from "@/data/trainings";
import s from "@/app/website-umzug/umzug.module.css";

/**
 * Standard-Cal.com-Inline-Embed (Simon 07.12., /scale-up-nrw), Darkmode.
 * Anders als components/audit-calendar.tsx lädt der Browser hier das
 * Cal.com-Script direkt (Privacy Policy Abschnitt 4b).
 *
 * Tracking: Cal.com meldet eine Buchung per "bookingSuccessfulV2"; wir
 * feuern daraus window-Event "ziri:scale-up-nrw:booked", consent-banner.tsx
 * hängt GA4/Meta (über GTM, nur mit Einwilligung) daran. UTM-Parameter und
 * fbclid aus der Seiten-URL gehen an Cal.com und stehen an der Buchung.
 */

const NAMESPACE = "free-audit";
const EMBED_SRC = "https://app.cal.com/embed/embed.js";

type CalApi = ((...args: unknown[]) => void) & {
  loaded?: boolean;
  ns?: Record<string, CalApi>;
  q?: unknown[];
};

declare global {
  interface Window {
    Cal?: CalApi;
  }
}

/* Offizieller Loader-Stub von Cal.com, als Funktion statt Inline-Script */
function loadCal(): CalApi {
  const w = window;
  if (w.Cal) return w.Cal;
  const push = (api: CalApi, args: IArguments | unknown[]) => {
    (api.q = api.q ?? []).push(args);
  };
  const cal = function (...args: unknown[]) {
    const self = w.Cal as CalApi;
    if (!self.loaded) {
      self.ns = {};
      self.q = self.q ?? [];
      const script = document.createElement("script");
      script.src = EMBED_SRC;
      script.async = true;
      document.head.appendChild(script);
      self.loaded = true;
    }
    if (args[0] === "init") {
      const api = function (...inner: unknown[]) {
        push(api as CalApi, inner);
      } as CalApi;
      const namespace = args[1];
      api.q = [];
      if (typeof namespace === "string") {
        self.ns![namespace] = self.ns![namespace] ?? api;
        push(self.ns![namespace], args);
        push(self, ["initNamespace", namespace]);
      } else push(self, args);
      return;
    }
    push(self, args);
  } as CalApi;
  w.Cal = cal;
  return cal;
}

export function CalEmbed() {
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || started.current) return;
    started.current = true;

    const Cal = loadCal();
    Cal("init", NAMESPACE, { origin: "https://app.cal.com" });
    const api = Cal.ns![NAMESPACE];

    const params = new URLSearchParams(window.location.search);
    const config: Record<string, string> = { layout: "month_view", theme: "dark" };
    for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"]) {
      const value = params.get(key);
      if (value) config[key] = value;
    }

    api("inline", { elementOrSelector: el, config, calLink: AUDIT_CAL_LINK });
    api("ui", {
      theme: "dark",
      hideEventTypeDetails: false,
      layout: "month_view",
      // Embed-Seite sonst weiß hinter dem Kalender
      styles: { body: { background: "transparent" } },
    });
    api("on", {
      action: "bookingSuccessfulV2",
      callback: () => {
        window.dispatchEvent(new CustomEvent("ziri:scale-up-nrw:booked"));
      },
    });
  }, []);

  return <div ref={ref} className={s.calEmbed} />;
}
