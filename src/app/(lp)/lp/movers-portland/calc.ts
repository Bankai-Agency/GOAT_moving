/**
 * Price calculator of /lp/movers-portland. Pure functions: the component
 * holds the choices, everything shown on screen is derived here.
 *
 * Rates are for two movers and a truck. To change a rate, change it here:
 * the calculator, the rate table and the "from" price all read these.
 */
export const BASE_RATE = {
  wk: { cash: 125, card: 135 }, // Mon-Thu
  we: { cash: 140, card: 150 }, // Fri-Sun and the last days of the month
} as const;
/** Added to the hourly rate for each mover above two. */
export const EXTRA_MOVER_RATE = 40;
/** One gas charge per move inside the Portland metro. */
export const GAS_FEE = 30;
export const HOURS = { min: 3, max: 8, step: 0.25 } as const;
export const MOVERS = [2, 3, 4] as const;

export type CalcDay = keyof typeof BASE_RATE;
export type CalcPay = keyof (typeof BASE_RATE)["wk"];
export type CalcState = {
  day: CalcDay;
  pay: CalcPay;
  movers: number;
  hours: number;
};

export const DEFAULT_CALC: CalcState = { day: "wk", pay: "cash", movers: 2, hours: HOURS.min };

/** "$405", "$1,122.50": cents only when the amount has them. */
export function formatMoney(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return (
    "$" +
    rounded.toLocaleString("en-US", {
      minimumFractionDigits: rounded % 1 ? 2 : 0,
      maximumFractionDigits: 2,
    })
  );
}

/** "3 hours", "4 hours 45 min". */
export function formatHours(hours: number): string {
  const whole = Math.floor(hours);
  const minutes = Math.round((hours - whole) * 60);
  return whole + (whole === 1 ? " hour" : " hours") + (minutes ? " " + minutes + " min" : "");
}

export function hourlyRate(state: CalcState): number {
  return BASE_RATE[state.day][state.pay] + EXTRA_MOVER_RATE * (state.movers - 2);
}

export type Estimate = {
  rate: number;
  labor: number;
  total: number;
  /** "$405" */
  totalText: string;
  /** "3 hours" */
  hoursText: string;
  /** Caption above the total. */
  label: string;
  /** Two lines: the labour sum, then the gas fee. */
  breakdown: string;
  /** One-line recap for the sticky price row on phones. */
  recap: string;
  /** What goes to the CRM note with the lead. Plain ASCII on purpose. */
  summary: string;
};

export function estimate(state: CalcState): Estimate {
  const rate = hourlyRate(state);
  const labor = rate * state.hours;
  const total = labor + GAS_FEE;
  const totalText = formatMoney(total);
  const hoursText = formatHours(state.hours);
  return {
    rate,
    labor,
    total,
    totalText,
    hoursText,
    label: state.hours === HOURS.min ? `Minimum for ${HOURS.min} hours` : "Estimated price",
    breakdown: `$${rate}/hr × ${state.hours} hrs = ${formatMoney(labor)}\n+ $${GAS_FEE} gas`,
    recap: `${state.movers} movers · ${hoursText.replace(" hours", " hrs").replace(" hour", " hr")} · $${rate}/hr + $${GAS_FEE} gas`,
    summary: `${state.movers} movers, ${hoursText}, ${state.day === "wk" ? "Mon-Thu" : "Fri-Sun/month-end"}, ${state.pay}: ${totalText}`,
  };
}

/** The smallest possible total: the "from" price in the hero. */
export const MIN_TOTAL = estimate(DEFAULT_CALC).total;
