import { after } from "next/server";

/* Lead handling runs AFTER the response is sent (via `after`), so the
   visitor isn't kept waiting on the CRM round-trip. Email notifications
   were removed — leads go to the MoveBoard CRM only. */

type QuoteBody = {
  fullName: string;
  email: string;
  phone: string;
  movingFrom: string;
  movingTo: string;
  moveDate: string;
  moveSize: string;
  message: string;
};

/* The CRM call happens after the visitor already has the answer, so it may
   take its time: three attempts with a pause between them. */
export const maxDuration = 60;

const CRM_URL =
  process.env.CRM_API_URL ?? "https://api.goatmovers.org/server/parser/get_lead_parsing";
const CRM_ATTEMPTS = 3;
const CRM_TIMEOUT_MS = 12_000;
const CRM_PAUSES_MS = [1_500, 4_000];

type CrmOutcome = { result: "ok" | "rejected" | "failed"; attempts: number; detail: string };

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/* One POST to the CRM. `retry` says whether another attempt can help:
   a timeout or a 5xx may pass next time, a refusal of the data will not. */
async function postToCrm(payload: unknown): Promise<{ ok: boolean; retry: boolean; detail: string }> {
  let res: Response;
  try {
    res = await fetch(CRM_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(CRM_TIMEOUT_MS),
    });
  } catch (err) {
    return { ok: false, retry: true, detail: `no answer: ${String(err).slice(0, 200)}` };
  }
  const text = (await res.text().catch(() => "")).slice(0, 400);
  if (!res.ok) {
    return { ok: false, retry: res.status >= 500 || res.status === 429, detail: `http ${res.status}: ${text}` };
  }
  /* MoveBoard can answer 200 and still refuse the lead: {"status": false, ...}. */
  try {
    const json = JSON.parse(text) as { status?: unknown };
    if (json && (json.status === false || json.status === "false")) {
      return { ok: false, retry: false, detail: `refused: ${text}` };
    }
  } catch {
    /* Not JSON: an OK answer is taken as accepted, the text stays in the log. */
  }
  return { ok: true, retry: false, detail: text };
}

async function sendToCrm(b: QuoteBody): Promise<CrmOutcome> {
  // Convert MM/DD/YYYY → YYYY-MM-DD for CRM
  let crmDate = "";
  if (b.moveDate) {
    const parts = b.moveDate.split("/");
    if (parts.length === 3) {
      crmDate = `${parts[2]}-${parts[0].padStart(2, "0")}-${parts[1].padStart(2, "0")}`;
    }
  }
  /* MoveBoard refuses a lead whose date is empty or not YYYY-MM-DD (HTTP 400,
     checked on 07.12.2026), and the date is optional on the forms. Such a
     lead goes with today's date in Pacific time, and the note says that the
     customer did not choose one. */
  let comments = b.message;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(crmDate)) {
    crmDate = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date());
    comments = ["Move date not chosen by the customer (the date in the card is the day of the request).", b.message]
      .filter(Boolean)
      .join("\n");
  }

  const crmPayload = {
    data: {
      field_first_name: b.fullName,
      field_e_mail: b.email || "",
      field_phone: b.phone,
      company_name: "source-website",
      thoroughfare_from: b.movingFrom,
      thoroughfare_to: b.movingTo,
      moving_from_zip: "",
      moving_to_zip: "",
      field_date: crmDate,
      field_move_service_type: b.moveSize,
      field_additional_comments: comments,
      field_last_name: "n/a",
      provider_id: 50,
    },
  };

  let detail = "";
  for (let attempt = 1; attempt <= CRM_ATTEMPTS; attempt++) {
    const answer = await postToCrm(crmPayload);
    detail = answer.detail;
    if (answer.ok) return { result: "ok", attempts: attempt, detail };
    if (!answer.retry) return { result: "rejected", attempts: attempt, detail };
    if (attempt < CRM_ATTEMPTS) await pause(CRM_PAUSES_MS[attempt - 1]);
  }
  return { result: "failed", attempts: CRM_ATTEMPTS, detail };
}

export async function POST(request: Request) {
  let body: Record<string, string>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const lead: QuoteBody = {
    fullName: body.fullName ?? "",
    email: body.email ?? "",
    phone: body.phone ?? "",
    movingFrom: body.movingFrom ?? "",
    movingTo: body.movingTo ?? "",
    moveDate: body.moveDate ?? "",
    moveSize: body.moveSize ?? "",
    message: body.message ?? "",
  };

  if (!lead.fullName || !lead.phone) {
    return Response.json(
      { error: "Name and phone are required" },
      { status: 400 },
    );
  }

  /* CRM delivery is gated by the CRM_ENABLED env var so it can be paused
     during testing without a code change:
       • unset / "true"  → leads are sent to the CRM (default)
       • "false"         → leads are NOT sent (forms + /thank-you still work)
     Flip the var in Vercel and redeploy to resume. */
  if (process.env.CRM_ENABLED === "false") {
    console.log("CRM disabled (CRM_ENABLED=false) — lead not sent:", lead.phone);
    return Response.json({ success: true, crm: "disabled" });
  }

  const page = request.headers.get("referer") ?? "";

  /* Send to CRM AFTER responding so the visitor gets an instant
     confirmation while the lead is delivered in the background.
     Every lead leaves one log line with what the CRM said. A lead the CRM
     did not take is logged in full: that line is the only copy of it. */
  after(async () => {
    let outcome: CrmOutcome;
    try {
      outcome = await sendToCrm(lead);
    } catch (err) {
      outcome = { result: "failed", attempts: 0, detail: String(err).slice(0, 300) };
    }
    const summary = {
      page,
      crm: outcome.result,
      attempts: outcome.attempts,
      hasEmail: Boolean(lead.email),
      hasDate: Boolean(lead.moveDate),
      detail: outcome.detail,
    };
    if (outcome.result === "ok") console.log("[lead] delivered", JSON.stringify(summary));
    else console.error("[lead] NOT IN CRM", JSON.stringify({ ...summary, lead }));
  });

  return Response.json({ success: true });
}
