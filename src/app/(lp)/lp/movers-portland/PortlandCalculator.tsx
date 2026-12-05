"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import {
  DEFAULT_CALC,
  HOURS,
  MOVERS,
  estimate,
  type CalcDay,
  type CalcPay,
  type CalcState,
} from "./calc";
import { nb } from "./nb";
import { prefersReducedMotion, pushEvent, sliderDrag, writeCalcSummary } from "./shared";

/* Price calculator (#price-calculator).

   dataLayer events, as the client's GTM setup expects them:
     calc_start      once, on the first change, with the values after it
     calc_change     0.8 s after the last change
     calc_cta_click  on the button under the total
   Each carries calc_day, calc_pay, calc_movers, calc_hours, calc_total. */

type Option<T> = { value: T; label: string; hint?: string };

const DAYS: Option<CalcDay>[] = [
  { value: "wk", label: "Mon-Thu", hint: "Lowest rate" },
  { value: "we", label: "Fri-Sun", hint: "or last days of the month" },
];
const PAYMENTS: Option<CalcPay>[] = [
  { value: "cash", label: "Cash" },
  { value: "card", label: "Card" },
];
const CREWS: Option<number>[] = MOVERS.map((n) => ({ value: n, label: `${n} movers` }));

function Segment<T extends string | number>({
  name,
  label,
  options,
  value,
  onPick,
}: {
  name: string;
  label: string;
  options: Option<T>[];
  value: T;
  /** `byPointer` is true for a click or tap, false for the arrow keys. */
  onPick: (value: T, byPointer: boolean) => void;
}) {
  const withHints = options.some((o) => o.hint);

  /* Radio group keyboard pattern: arrows move the choice and the focus. */
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? 1
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? -1
          : 0;
    if (!step) return;
    e.preventDefault();
    const current = options.findIndex((o) => o.value === value);
    const next = (current + step + options.length) % options.length;
    onPick(options[next].value, false);
    e.currentTarget.querySelectorAll<HTMLButtonElement>("button")[next]?.focus();
  };

  return (
    <div
      className={withHints ? "pdx-seg pdx-seg-2" : "pdx-seg"}
      data-k={name}
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKeyDown}
    >
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={on}
            className={on ? "pdx-on" : undefined}
            data-v={o.value}
            tabIndex={on ? 0 : -1}
            onClick={() => onPick(o.value, true)}
          >
            {o.hint ? (
              <>
                <b>{o.label}</b>
                <span>{nb(o.hint)}</span>
              </>
            ) : (
              nb(o.label)
            )}
          </button>
        );
      })}
    </div>
  );
}

export function PortlandCalculator() {
  const [state, setState] = useState<CalcState>(DEFAULT_CALC);
  const est = estimate(state);

  /* The choices as of the last change. Timers and event pushes read this,
     not the render-time `state`, so they always report the latest values. */
  const live = useRef<CalcState>(DEFAULT_CALC);
  const started = useRef(false);
  const changeTimer = useRef(0);
  const tickNext = useRef(false);
  const totalRef = useRef<HTMLDivElement>(null);
  const topTotalRef = useRef<HTMLElement>(null);
  const [announced, setAnnounced] = useState("");

  const pushCalcEvent = (event: string) => {
    const s = live.current;
    pushEvent({
      event,
      calc_day: s.day,
      calc_pay: s.pay,
      calc_movers: s.movers,
      calc_hours: s.hours,
      calc_total: Math.round(estimate(s).total * 100) / 100,
    });
  };

  const change = (patch: Partial<CalcState>, byPointer = false) => {
    const next = { ...live.current, ...patch };
    live.current = next;
    /* The total "ticks" only after a tap on an option: on a slider drag it
       would flicker on every step. The flag lives until the next commit. */
    if (byPointer) tickNext.current = true;
    setState(next);

    const firstChange = !started.current;
    started.current = true;
    window.clearTimeout(changeTimer.current);
    changeTimer.current = window.setTimeout(() => pushCalcEvent("calc_change"), 800);
    writeCalcSummary(estimate(next).summary);
    if (firstChange) pushCalcEvent("calc_start");
  };

  useEffect(() => () => window.clearTimeout(changeTimer.current), []);

  /* Replay the tick animation on both totals when the amount changed. */
  useEffect(() => {
    if (!tickNext.current || prefersReducedMotion()) return;
    for (const el of [totalRef.current, topTotalRef.current]) {
      if (!el) continue;
      el.classList.remove("pdx-tick");
      void el.offsetWidth; // restart the animation
      el.classList.add("pdx-tick");
    }
  }, [est.totalText]);

  /* Declared after the tick effect, so it runs after it: a tap that left the
     amount as it was must not make the next slider step tick. */
  useEffect(() => {
    tickNext.current = false;
  });

  /* Screen readers hear the new total once the choice settles, not on every slider step. */
  useEffect(() => {
    const t = window.setTimeout(() => setAnnounced(`${est.label}: ${est.totalText}`), 500);
    return () => window.clearTimeout(t);
  }, [est.label, est.totalText]);

  const sliderFill = ((state.hours - HOURS.min) / (HOURS.max - HOURS.min)) * 100 + "%";
  const holdSlider = () => {
    sliderDrag.active = true;
  };
  const releaseSlider = () => {
    sliderDrag.active = false;
  };

  return (
    <div className="pdx-calc">
      <div className="pdx-calc-main">
        <h2 className="pdx-calc-h">Estimate Your Price</h2>
        <p className="pdx-calc-sub">
          {nb("Local moves are billed by the hour. Pick your options and see the math.")}
        </p>
        {/* Phones and tablets: the price stays in view while the options are chosen. */}
        <div className="pdx-c-top" aria-hidden="true">
          <b id="c-top-t" ref={topTotalRef}>
            {est.totalText}
          </b>
          <span id="c-top-d">{nb(est.recap)}</span>
        </div>

        <div className="pdx-c-label">{nb("1. Moving day")}</div>
        <Segment
          name="day"
          label="Moving day"
          options={DAYS}
          value={state.day}
          onPick={(day, byPointer) => change({ day }, byPointer)}
        />

        <div className="pdx-c-label">2. Payment</div>
        <Segment
          name="pay"
          label="Payment"
          options={PAYMENTS}
          value={state.pay}
          onPick={(pay, byPointer) => change({ pay }, byPointer)}
        />

        <div className="pdx-c-label">3. Movers</div>
        <Segment
          name="movers"
          label="Movers"
          options={CREWS}
          value={state.movers}
          onPick={(movers, byPointer) => change({ movers }, byPointer)}
        />

        <div className="pdx-c-label">
          4. Hours <b id="c-h">{nb(est.hoursText)}</b>
        </div>
        <input
          type="range"
          id="hrs"
          min={HOURS.min}
          max={HOURS.max}
          step={HOURS.step}
          value={state.hours}
          aria-label="Hours"
          aria-valuetext={est.hoursText}
          style={{ "--p": sliderFill } as CSSProperties}
          onChange={(e) => change({ hours: Number(e.target.value) })}
          onPointerDown={holdSlider}
          onTouchStart={holdSlider}
          onPointerUp={releaseSlider}
          onPointerCancel={releaseSlider}
          onTouchEnd={releaseSlider}
          onTouchCancel={releaseSlider}
          onBlur={releaseSlider}
        />
        <div className="pdx-c-scale">
          <span>{HOURS.min}-hour minimum</span>
          <span>{nb(`${HOURS.max} hours`)}</span>
        </div>
        <p className="pdx-c-note">
          {nb(`After ${HOURS.min} hours, time is billed in 15-minute steps.`)}
        </p>
      </div>

      <div className="pdx-c-res">
        <span className="pdx-sr-only" aria-live="polite" id="c-sr">
          {announced}
        </span>
        <div className="pdx-c-tl" id="c-tl">
          {nb(est.label)}
        </div>
        <div className="pdx-c-total" id="c-total" ref={totalRef}>
          {est.totalText}
        </div>
        <div className="pdx-c-break" id="c-break">
          {nb(est.breakdown)}
        </div>
        <a
          className="pdx-btn pdx-c-cta"
          href="#quote"
          onClick={() => {
            pushCalcEvent("calc_cta_click");
            /* Asking for a quote from here counts as using the calculator,
               even with the default choice. */
            writeCalcSummary(estimate(live.current).summary);
          }}
        >
          Get My Free Quote
        </a>
        <p className="pdx-c-fine">
          {nb(
            "This is an estimate, not a quote. You pay for the actual time worked, from the first item loaded to the last one unloaded. Gas is $30 in the Portland metro ($80 outside it; some larger jobs $100). Time after 8 hours is billed at 1.5× the hourly rate.",
          )}
        </p>
      </div>
    </div>
  );
}
