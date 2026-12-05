"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type RefObject,
} from "react";
import { formatUsPhone } from "@/app/(lp)/lp4/ui/LPInput";
import { submitQuote } from "@/lib/analytics/submit-quote";
import { siteContent } from "@/lib/content";
import { formatPhone, phoneHref } from "@/lib/content/phone";
import { HOME_SIZES } from "./content";
import { nb } from "./nb";
import { CALC_SUMMARY_FIELD, pushEvent, readCalcSummary, subscribeCalcSummary } from "./shared";

/* Quote form of /lp/movers-portland: contact details, then move details.

   The look and the wording follow the client's sample. What the form
   sends and how the tag manager sees it stay as on the previous page,
   because the GTM container was not changed with this release:

   - No <form> element and no submit event, like the old StepQuoteForm.
     The container has listeners on form submits and on "abandoned" forms
     that would start firing for a real <form>.
   - The Google Ads conversion, the GA4 "Send Form" event, the lead sheet
     and the backup email all fire in GTM on a CLICK whose text contains
     "Continue", while #lp-input-fullName and #lp-input-phone are filled.
     So those ids and that word on the step-1 button must stay.
   - GTM then reads the name from input[placeholder="Enter your name"] and
     the phone from the LAST input[type="tel"] on the page. The sample has
     another placeholder and a mask without "+1", so two hidden mirror
     fields (GtmMirror) keep giving GTM what it reads today.

   Remove the mirrors only together with a GTM change (the dataLayer
   already gets a clean `generate_lead` event from submitQuote). */

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Ten national digits; a leading country "1" of an 11-digit number is dropped. */
function tenDigits(value: string): string {
  let d = value.replace(/\D/g, "");
  if (d.length === 11 && d[0] === "1") d = d.slice(1);
  return d.slice(0, 10);
}

/** "(503) 555-0199", built up as the digits arrive. */
function maskPhone(digits: string): string {
  if (digits.length > 6) return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  if (digits.length > 3) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return digits;
}

/** The date input gives YYYY-MM-DD; the quote API takes MM/DD/YYYY. */
function toUsDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return y && m && d ? `${m}/${d}/${y}` : "";
}

const isCoarsePointer = () => window.matchMedia("(pointer:coarse)").matches;

type Validity = { name?: boolean; phone?: boolean; email?: boolean };

/** Hidden fields the live GTM container reads. See the note at the top. */
function GtmMirror({ name, phoneDigits }: { name: string; phoneDigits: string }) {
  return (
    <>
      <input type="hidden" placeholder="Enter your name" value={name} readOnly data-gtm-mirror="name" />
      <input
        type="tel"
        value={formatUsPhone(phoneDigits)}
        hidden
        disabled
        readOnly
        tabIndex={-1}
        aria-hidden="true"
        data-gtm-mirror="phone"
      />
    </>
  );
}

export function PortlandQuoteForm() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [moveDate, setMoveDate] = useState("");
  const [zipFrom, setZipFrom] = useState("");
  const [zipTo, setZipTo] = useState("");
  const [homeSize, setHomeSize] = useState("");
  const [validity, setValidity] = useState<Validity>({});
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);

  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const thanksRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const sendRef = useRef<HTMLButtonElement>(null);
  const shownStep = useRef(step);

  const phoneDigits = tenDigits(phone);
  const calcSummary = useSyncExternalStore(subscribeCalcSummary, readCalcSummary, () => "");
  const tel = phoneHref(siteContent.phone);
  const telText = formatPhone(siteContent.phone, "short");

  /* Move the focus with the step, without scrolling the page. On touch
     screens the date field is left alone so the keyboard does not pop up. */
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    if (step === 1) nameRef.current?.focus({ preventScroll: true });
    else if (step === 2 && !isCoarsePointer()) dateRef.current?.focus({ preventScroll: true });
    else if (step === 3) thanksRef.current?.focus({ preventScroll: true });
  }, [step]);

  const fieldState = (key: keyof Validity) => ({
    wrap: validity[key] === false ? "pdx-fld pdx-bad" : "pdx-fld",
    invalid: validity[key] === undefined ? undefined : !validity[key],
  });

  const goToDetails = () => {
    const trimmedEmail = email.trim();
    const checked: Validity = {
      name: name.trim().length > 1,
      phone: phoneDigits.length === 10,
      email: !trimmedEmail || EMAIL.test(trimmedEmail),
    };
    setValidity(checked);
    if (!checked.name) return nameRef.current?.focus();
    if (!checked.phone) return phoneRef.current?.focus();
    if (!checked.email) return emailRef.current?.focus();
    pushEvent({ event: "form_step1" });
    setStep(2);
  };

  const send = async () => {
    if (sending) return;
    setSending(true);
    setFailed(false);
    const size = HOME_SIZES.find((s) => s.label === homeSize);
    const note = [
      calcSummary && `Calculator estimate: ${calcSummary}`,
      size && "note" in size && `Home size: ${size.label}`,
    ]
      .filter(Boolean)
      .join("\n");
    /* Same payload as every other quote form on the site. */
    const delivered = await submitQuote(
      {
        fullName: name.trim(),
        email: email.trim(),
        phone: formatUsPhone(phoneDigits),
        movingFrom: zipFrom,
        movingTo: zipTo,
        moveDate: toUsDate(moveDate),
        moveSize: size?.crm ?? "",
        message: note,
      },
      { formLocation: "embedded_hero", city: "Portland" },
    );
    setSending(false);
    if (delivered) setStep(3);
    else setFailed(true);
  };

  /* Enter in a field presses the step's button. A real click, not a direct
     call: GTM counts the lead on the click (see the note at the top). */
  const pressOnEnter = (e: KeyboardEvent, button: RefObject<HTMLButtonElement | null>) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    button.current?.click();
  };
  const onStep1Enter = (e: KeyboardEvent) => pressOnEnter(e, nextRef);
  const onStep2Enter = (e: KeyboardEvent) => pressOnEnter(e, sendRef);

  const nameField = fieldState("name");
  const phoneField = fieldState("phone");
  const emailField = fieldState("email");

  return (
    <div className="pdx-qcard" id="quote" data-lp-quote-form="">
      <div id="qform" role="group" aria-label="Free quote request">
        <input type="hidden" name={CALC_SUMMARY_FIELD} value={calcSummary} readOnly />

        <div id="qs1" hidden={step !== 1}>
          <div className="pdx-qhead">
            <h2>{nb("Free Quote for Your Move")}</h2>
            <span className="pdx-qstep">{nb("Step 1 of 2")}</span>
          </div>
          <p className="pdx-qlead">{nb("Two quick steps, then we call you with your price.")}</p>

          <div className={nameField.wrap}>
            <label htmlFor="lp-input-fullName">
              Full name <i>*</i>
            </label>
            <input
              ref={nameRef}
              id="lp-input-fullName"
              name="fullName"
              autoComplete="name"
              placeholder="Jane Smith"
              required
              value={name}
              aria-invalid={nameField.invalid}
              aria-describedby={nameField.invalid ? "lp-input-fullName-err" : undefined}
              onChange={(e) => {
                setName(e.target.value);
                if (e.target.value.trim().length > 1) setValidity((v) => ({ ...v, name: true }));
              }}
              onKeyDown={onStep1Enter}
            />
            <div className="pdx-err" id="lp-input-fullName-err">
              Please enter your name.
            </div>
          </div>

          <div className={phoneField.wrap}>
            <label htmlFor="lp-input-phone">
              Phone <i>*</i>
            </label>
            <input
              ref={phoneRef}
              id="lp-input-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              placeholder="(503) 555-0199"
              required
              value={phone}
              aria-invalid={phoneField.invalid}
              aria-describedby={phoneField.invalid ? "lp-input-phone-err" : undefined}
              onChange={(e) => {
                const digits = tenDigits(e.target.value);
                setPhone(maskPhone(digits));
                if (digits.length === 10) setValidity((v) => ({ ...v, phone: true }));
              }}
              onKeyDown={onStep1Enter}
            />
            <div className="pdx-err" id="lp-input-phone-err">
              {nb("Please enter a 10-digit phone number.")}
            </div>
          </div>

          <div className={emailField.wrap}>
            <label htmlFor="lp-input-email">Email</label>
            <input
              ref={emailRef}
              id="lp-input-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              aria-invalid={emailField.invalid}
              aria-describedby={emailField.invalid ? "lp-input-email-err" : undefined}
              onChange={(e) => {
                setEmail(e.target.value);
                const value = e.target.value.trim();
                if (validity.email === false && (!value || EMAIL.test(value))) {
                  setValidity((v) => ({ ...v, email: true }));
                }
              }}
              onKeyDown={onStep1Enter}
            />
            <div className="pdx-err" id="lp-input-email-err">
              Please check your email address.
            </div>
          </div>

          <p className="pdx-qnext">{nb("Step 2: move date, ZIP codes and home size.")}</p>
          {/* "Continue" in this label is what GTM looks for. Do not reword it. */}
          <button ref={nextRef} className="pdx-btn" type="button" id="q-next" onClick={goToDetails}>
            {nb("Continue to Move Details")}
          </button>
          <p className="pdx-qtalk">
            {nb("Prefer to talk?")} <a href={tel}>Call {telText}</a>
          </p>
          <p className="pdx-qsafe">{nb("We use your number only to call you about your move.")}</p>
        </div>

        <div id="qs2" hidden={step !== 2}>
          <div className="pdx-qhead">
            <h2>Move Details</h2>
            <span className="pdx-qstep">{nb("Step 2 of 2")}</span>
          </div>
          <p className="pdx-qlead">{nb("This helps us give you an accurate price on the call.")}</p>

          <div className="pdx-fld">
            <label htmlFor="lp-input-moveDate">Move date</label>
            <input
              ref={dateRef}
              id="lp-input-moveDate"
              name="moveDate"
              type="date"
              value={moveDate}
              onChange={(e) => setMoveDate(e.target.value)}
              onKeyDown={onStep2Enter}
            />
          </div>
          <div className="pdx-row2">
            <div className="pdx-fld">
              <label htmlFor="lp-input-movingFrom">From ZIP</label>
              <input
                id="lp-input-movingFrom"
                name="movingFrom"
                inputMode="numeric"
                autoComplete="postal-code"
                maxLength={5}
                placeholder="97211"
                value={zipFrom}
                onChange={(e) => setZipFrom(e.target.value.replace(/\D/g, "").slice(0, 5))}
                onKeyDown={onStep2Enter}
              />
            </div>
            <div className="pdx-fld">
              <label htmlFor="lp-input-movingTo">To ZIP</label>
              <input
                id="lp-input-movingTo"
                name="movingTo"
                inputMode="numeric"
                maxLength={5}
                placeholder="98660"
                value={zipTo}
                onChange={(e) => setZipTo(e.target.value.replace(/\D/g, "").slice(0, 5))}
                onKeyDown={onStep2Enter}
              />
            </div>
          </div>
          <div className="pdx-fld">
            <label htmlFor="lp-input-moveSize">Home size</label>
            <select
              id="lp-input-moveSize"
              name="moveSize"
              value={homeSize}
              onChange={(e) => setHomeSize(e.target.value)}
            >
              <option value="">Choose…</option>
              {HOME_SIZES.map((s) => (
                <option key={s.label}>{s.label}</option>
              ))}
            </select>
          </div>

          <button ref={sendRef} className="pdx-btn" type="button" disabled={sending} onClick={send}>
            {sending ? "Sending…" : "Get My Free Quote"}
          </button>
          {failed && (
            <p className="pdx-qfail" role="alert">
              {nb("We could not send your request. Please try again or call")}{" "}
              <a href={tel}>{telText}</a>.
            </p>
          )}
          <button className="pdx-qback" type="button" id="q-back" onClick={() => setStep(1)}>
            Back
          </button>
        </div>

        <div id="qs3" className="pdx-qthanks" hidden={step !== 3} tabIndex={-1} ref={thanksRef}>
          <h2>Thank you!</h2>
          <p>
            {nb("We'll call you shortly with your quote. Need us sooner?")}{" "}
            <a href={tel}>
              <b>Call {telText}</b>
            </a>
          </p>
        </div>

        <p className="pdx-qid">
          USDOT {siteContent.usdot} · MC {siteContent.mc}
        </p>
      </div>
      <GtmMirror name={name.trim()} phoneDigits={phoneDigits} />
    </div>
  );
}
