import { NextResponse } from "next/server";
import { honeypotValue, sendHoneypotNotice } from "@/lib/honeypot";
import { sendMetaLead } from "@/lib/meta-capi";
import { createPipedriveAuditLead } from "@/lib/training-integrations";
import { isFreeEmail } from "@/lib/work-email";
import {
  describeFailure,
  sendIntegrationAlert,
  type FailedTarget,
} from "@/lib/ziri-alert";

/**
 * Free audit request from the new site's ad landing page (/free-audit on
 * ziri-website-2026, which reaches this route through its Worker).
 *
 * - Stores nothing. Forwards the request:
 *     1. Notification to ZIRI via Resend (same inbox as the audit "yes"
 *        answers on the thank-you page), else server log (dev)
 *     2. Pipedrive: organization + person + lead + note
 *     3. Meta CAPI "Lead" from the server, only for $1M+ revenue (the
 *        qualified answers), with the page address
 * - Honeypot (lib/honeypot.ts) as on the other forms.
 * - The answer says whether the page shows the booking calendar
 *   (/api/audit/slots + /api/audit/book): $1M+ revenue.
 *
 * Privacy policy (new site, /privacy) must describe this form.
 */

const NOTIFY_TO = process.env.WEBINAR_EMAIL_TO ?? "media@simonziri.com";
const NOTIFY_FROM =
  process.env.CONTACT_EMAIL_FROM ?? "ZIRI Website <onboarding@resend.dev>";

/* "Which fits best?" on the form (Simon 06.12.). */
const AUDIT_ROLES = [
  { value: "in-house-b2b", label: "B2B products or services" },
  { value: "for-clients", label: "Agency, freelance, consulting" },
  { value: "other", label: "Other" },
];

const REVENUE = ["Under $1M", "$1M–$10M", "$10M–$50M", "$50M–$250M", "$250M+"];

/* Domain with a dot, optional protocol and path (e.g. acme.com) */
const URL_PATTERN = /^(https?:\/\/)?[^\s/.]+(\.[^\s/.]+)+(\/\S*)?$/i;

const asTrimmed = (value: unknown, max: number): string | null =>
  typeof value === "string" && value.trim().length > 0 && value.length <= max
    ? value.trim()
    : null;

/** Only our own pages count as the page address sent to Meta. */
function ownPageUrl(value: unknown): string | null {
  const raw = asTrimmed(value, 2000);
  if (!raw) return null;
  try {
    const url = new URL(raw);
    const own =
      url.hostname === "simonziri.com" ||
      url.hostname.endsWith(".simonziri.com") ||
      url.hostname.endsWith(".workers.dev") ||
      url.hostname === "localhost";
    return own ? url.toString() : null;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  let payload: Record<string, unknown>;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  const honeypot = honeypotValue(payload);
  if (honeypot) {
    await sendHoneypotNotice("free audit form", NOTIFY_TO, payload, honeypot);
    return NextResponse.json({ ok: true, calendar: false });
  }

  const name = asTrimmed(payload.name, 200);
  const email = asTrimmed(payload.email, 320);
  const website = asTrimmed(payload.website, 320);
  const role = AUDIT_ROLES.find((r) => r.value === payload.role);
  const revenue = asTrimmed(payload.revenue, 40);
  const pain = asTrimmed(payload.pain, 3000);

  if (
    !name ||
    !email ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !website ||
    !URL_PATTERN.test(website) ||
    !role ||
    !revenue ||
    !REVENUE.includes(revenue)
  ) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  if (isFreeEmail(email)) {
    return NextResponse.json({ ok: false, error: "email" }, { status: 400 });
  }

  // One name field: first word as first name, the rest as last name (Meta, Pipedrive).
  const [firstName, ...rest] = name.split(/\s+/);
  const lastName = rest.join(" ");
  // No company field: the website's host stands in for the organization.
  const company = website
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .split("/")[0]
    .toLowerCase();

  const audit = {
    name,
    firstName,
    lastName,
    company,
    email,
    website,
    roleLabel: role.label,
    revenue,
    pain,
    pageUrl: ownPageUrl(payload.page_url),
    utmSource: asTrimmed(payload.utm_source, 200),
    utmCampaign: asTrimmed(payload.utm_campaign, 200),
    utmContent: asTrimmed(payload.utm_content, 200),
    utmTerm: asTrimmed(payload.utm_term, 200),
    submittedAt: new Date().toISOString(),
  };
  // Calendar and Meta Lead: $1M+ revenue, agencies included (Simon 06.12.).
  const calendar = revenue !== "Under $1M";

  const notify = async () => {
    const text = [
      `Free audit request via simonziri.com`,
      ``,
      `Name:     ${name}`,
      `Website:  ${website}`,
      `Email:    ${email}`,
      `Works:    ${role.label}`,
      `Revenue:  ${revenue}`,
      `Booking calendar: ${
        calendar
          ? "shown. Check Cal.com for a booking; if none, follow up."
          : "not shown (under $1M). Follow up by email."
      }`,
      ``,
      `What's bothering them:`,
      pain ?? "—",
      ``,
      `Page:         ${audit.pageUrl ?? "-"}`,
      `utm_source:   ${audit.utmSource ?? "-"}`,
      `utm_campaign: ${audit.utmCampaign ?? "-"}`,
      `utm_content:  ${audit.utmContent ?? "-"}`,
      `utm_term:     ${audit.utmTerm ?? "-"}`,
      ``,
      `Sent at: ${audit.submittedAt}`,
    ].join("\n");
    if (!process.env.RESEND_API_KEY) {
      console.log("[audit-request] submission", audit);
      return;
    }
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: NOTIFY_FROM,
        to: [NOTIFY_TO],
        reply_to: email,
        subject: `Free audit request (${revenue}): ${company}`,
        text,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`resend ${response.status}`);
  };

  const [notified, pipedrive, meta] = await Promise.allSettled([
    notify(),
    createPipedriveAuditLead(audit),
    calendar
      ? sendMetaLead({
          request,
          email,
          firstName,
          lastName: lastName || null,
          fbclid: asTrimmed(payload.fbclid, 500),
          contentName: "free-audit",
          pageUrl: audit.pageUrl,
        })
      : Promise.resolve({ status: "skipped" as const }),
  ]);

  const failures: FailedTarget[] = [];
  for (const [target, result] of [
    ["notification", notified],
    ["pipedrive", pipedrive],
    ["meta capi", meta],
  ] as const) {
    if (result.status === "rejected") {
      failures.push({ target, error: describeFailure(result.reason) });
      console.error(
        `[audit-request] ${target} failed:`,
        describeFailure(result.reason),
      );
    }
  }
  await sendIntegrationAlert(
    "Free audit request",
    [`Email:    ${email}`, `Company:  ${company}`, `Website:  ${website}`],
    failures,
  );

  // Neither the mail nor Pipedrive got it: the visitor must try again.
  if (notified.status === "rejected" && pipedrive.status === "rejected") {
    return NextResponse.json({ ok: false, error: "delivery" }, { status: 502 });
  }
  return NextResponse.json({ ok: true, calendar });
}
