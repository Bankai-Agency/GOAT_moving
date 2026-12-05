import type { Metadata, Viewport } from "next";
import Image from "next/image";
import { siteContent } from "@/lib/content";
import { formatPhone, phoneHref } from "@/lib/content/phone";
import { BASE_RATE, EXTRA_MOVER_RATE, GAS_FEE, HOURS, MIN_TOTAL, formatMoney } from "./calc";
import {
  AREAS,
  FAQ,
  INCLUDED,
  PRICED_SEPARATELY,
  PRICE_FACTS,
  RATINGS,
  REVIEWS,
  STEPS,
} from "./content";
import { nb } from "./nb";
import { PortlandBehaviors } from "./PortlandBehaviors";
import { PortlandCalculator } from "./PortlandCalculator";
import { PortlandFooter } from "./PortlandFooter";
import { PortlandQuoteForm } from "./PortlandQuoteForm";
import "./portland.css";

/* /lp/movers-portland: the Google Ads landing for Portland, rebuilt from
   the client's sample of 05.12.2026. A static segment, so it wins over
   /lp/[slug], which still serves every other city on the lp4 design.

   Everything here is one page with its own stylesheet (portland.css,
   classes prefixed `pdx-`). None of the lp4 styles are loaded. */

const minPrice = formatMoney(MIN_TOTAL);

export const metadata: Metadata = {
  title: `Portland Movers From ${minPrice}`,
  description: `Local Portland moves from ${minPrice}: 2 movers and a truck for ${HOURS.min} hours, gas included. Estimate your price online and get a free quote.`,
  /* An ad landing, like the other /lp pages: kept out of search. */
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  /* Lets env(safe-area-inset-bottom) be non-zero, for the phone bottom bar. */
  viewportFit: "cover",
  themeColor: "#0c0c0c",
  colorScheme: "dark",
};

const HERO = {
  small: "/lp/portland/hero-768.webp",
  large: "/lp/portland/hero-1149.webp",
  sizes: "(max-width: 991px) 100vw, 60vw",
};
const heroSrcSet = `${HERO.small} 768w, ${HERO.large} 1149w`;

/* The review profiles, without the share-tracking query the site data carries. */
const YELP_URL = siteContent.social.yelp.split("?")[0];
const GOOGLE_URL = siteContent.social.google.split("?")[0];

function Check() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#ffe533" />
      <path
        d="M7 12.4l3.2 3.1L17 8.8"
        fill="none"
        stroke="#151414"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PhoneGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z" />
    </svg>
  );
}

/** Round Yelp / Google badge. `size` is the icon inside, in px. */
function SourceIcon({ source, size }: { source: "yelp" | "google"; size: number }) {
  return (
    <span className={source === "yelp" ? "pdx-ic pdx-ic-yelp" : "pdx-ic pdx-ic-g"}>
      {/* The box is square by inline style: the site reset gives images
          `height: auto`, and these logos are not square files. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={source === "yelp" ? "/icons/yelp-white.svg" : "/icons/google-color.svg"}
        alt=""
        width={size}
        height={size}
        style={{ width: size, height: size }}
      />
    </span>
  );
}

export default function PortlandLandingPage() {
  const tel = phoneHref(siteContent.phone);
  const telText = formatPhone(siteContent.phone, "short");

  return (
    <div className="pdx-page">
      {/* The hero photo is the largest paint: fetch it before the stylesheet settles. */}
      <link
        rel="preload"
        as="image"
        href={HERO.small}
        imageSrcSet={heroSrcSet}
        imageSizes={HERO.sizes}
        fetchPriority="high"
      />

      <div className="pdx-root">
        <header className="pdx-nav" id="nav">
          <div className="pdx-wrap">
            {/* Not a link: an ad landing keeps the visitor on the page. */}
            <span className="pdx-nav-logo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/icons/logo.svg" alt="GOAT Movers" width={82} height={39} />
            </span>
            <a className="pdx-btn pdx-btn-ghost" href={tel}>
              <PhoneGlyph />
              {telText}
            </a>
            <a className="pdx-btn pdx-nav-quote" href="#quote">
              Get My Free Quote
            </a>
          </div>
        </header>

        <main>
          <section className="pdx-hero">
            <div className="pdx-wrap pdx-hero-grid">
              <div className="pdx-hero-copy">
                <div className="pdx-hero-photo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={HERO.small}
                    srcSet={heroSrcSet}
                    sizes={HERO.sizes}
                    width={1149}
                    height={766}
                    alt="GOAT Movers crew in front of their moving truck"
                    fetchPriority="high"
                  />
                </div>
                <div className="pdx-hero-text">
                  <h1>
                    Portland Movers
                    <br />
                    from <span className="pdx-y">{minPrice}</span>
                  </h1>
                  <p className="pdx-hero-sub">
                    Two movers + truck: from <mark>${BASE_RATE.wk.cash}/hr</mark>,
                    <br className="pdx-m-br" /> {HOURS.min}-hour minimum, plus ${GAS_FEE}&nbsp;gas
                    fee.
                  </p>
                  <p className="pdx-hero-inc">
                    <Check />
                    Stairs, assembly &amp; wrapping included.
                  </p>
                  <div className="pdx-rates">
                    <span className="pdx-rate">
                      <SourceIcon source="yelp" size={14} />
                      Yelp {RATINGS.yelp.score}
                      <span className="pdx-cnt">({RATINGS.yelp.count})</span>
                    </span>
                    <span className="pdx-rate">
                      <SourceIcon source="google" size={16} />
                      Google {RATINGS.google.score}
                      <span className="pdx-cnt">({RATINGS.google.count})</span>
                    </span>
                  </div>
                </div>
              </div>

              <PortlandQuoteForm />
            </div>
          </section>

          <section className="pdx-sec" id="price-calculator" style={{ paddingTop: 8 }}>
            <div className="pdx-wrap">
              <PortlandCalculator />
            </div>
          </section>

          <section className="pdx-sec" id="pricing">
            <div className="pdx-wrap">
              <h2 className="pdx-sec-h">{nb("What You Pay, Line by Line")}</h2>
              <p className="pdx-sec-sub">
                {nb(
                  "You pay for the time the crew works. Here is every rate, so the total on moving day matches the math.",
                )}
              </p>
              <div className="pdx-price-grid">
                <div>
                  <table className="pdx-ptable">
                    <thead>
                      <tr>
                        <th scope="col">{nb("2 movers + truck")}</th>
                        <th scope="col">Cash</th>
                        <th scope="col">Card</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Mon-Thu</td>
                        <td>${BASE_RATE.wk.cash}/hr</td>
                        <td>${BASE_RATE.wk.card}/hr</td>
                      </tr>
                      <tr>
                        <td>Fri-Sun, month-end</td>
                        <td>${BASE_RATE.we.cash}/hr</td>
                        <td>${BASE_RATE.we.card}/hr</td>
                      </tr>
                    </tbody>
                  </table>
                  <p className="pdx-pnote">
                    {nb(`Need a third mover? Add $${EXTRA_MOVER_RATE}/hr for each extra mover.`)}
                  </p>
                </div>
                <div className="pdx-facts">
                  {PRICE_FACTS.map((f) => (
                    <div className="pdx-fact" key={f.title}>
                      <h3>{nb(f.title)}</h3>
                      <p>{nb(f.text)}</p>
                    </div>
                  ))}
                  <div className="pdx-fact">
                    <h3>Example</h3>
                    <p>
                      {nb(
                        `${HOURS.min} hours on a Tuesday, paid in cash: ${HOURS.min} × $${BASE_RATE.wk.cash} + $${GAS_FEE} gas =`,
                      )}{" "}
                      <b>{minPrice}</b>.
                    </p>
                  </div>
                </div>
              </div>
              <div className="pdx-lists">
                <div className="pdx-list">
                  <h3>{nb("Included at no extra charge")}</h3>
                  <ul>
                    {INCLUDED.map((item) => (
                      <li key={item}>
                        <Check />
                        {nb(item)}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="pdx-list">
                  <h3>Priced separately</h3>
                  <ul>
                    {PRICED_SEPARATELY.map((row) => (
                      <li key={row.item}>
                        {nb(row.item)}
                        <b>{row.price}</b>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="pdx-cta-row">
                <a className="pdx-btn" href="#quote">
                  Get My Free Quote
                </a>
              </div>
            </div>
          </section>

          <section className="pdx-sec" id="reviews">
            <div className="pdx-wrap">
              <div className="pdx-rv-top">
                <div>
                  <h2 className="pdx-sec-h">Real Moves. Real Reviews.</h2>
                  <div className="pdx-rv-score">
                    <b>
                      {RATINGS.yelp.score}
                      <small>/5</small>
                    </b>
                    <span>
                      {nb(`${RATINGS.yelp.count} reviews on Yelp.`)} <br />
                      {nb(
                        `${RATINGS.google.score} on Google from ${RATINGS.google.count} reviews.`,
                      )}
                    </span>
                    <div className="pdx-rv-links">
                      <a
                        className="pdx-rv-link"
                        href={YELP_URL}
                        target="_blank"
                        rel="noopener"
                        aria-label="GOAT Movers reviews on Yelp (opens in a new tab)"
                      >
                        <SourceIcon source="yelp" size={20} />
                      </a>
                      <a
                        className="pdx-rv-link"
                        href={GOOGLE_URL}
                        target="_blank"
                        rel="noopener"
                        aria-label="GOAT Movers reviews on Google (opens in a new tab)"
                      >
                        <SourceIcon source="google" size={22} />
                      </a>
                    </div>
                  </div>
                </div>
                <div className="pdx-rv-arrows">
                  <button type="button" data-d="-1" aria-label="Previous reviews">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M15 5l-7 7 7 7" />
                    </svg>
                  </button>
                  <button type="button" data-d="1" aria-label="Next reviews">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
              <div className="pdx-rv-track" id="rv-track" tabIndex={0} aria-label="Customer reviews">
                {REVIEWS.map((r) => (
                  <article className="pdx-rv" key={r.name}>
                    <div className="pdx-rv-stars" aria-label="5 stars">
                      ★★★★★
                    </div>
                    <q>{nb(r.text)}</q>
                    <div className="pdx-rv-who">
                      <i>{r.name[0].toUpperCase()}</i>
                      <span>
                        {nb(r.name)}
                        <small>{nb(r.meta)}</small>
                      </span>
                      <a
                        className="pdx-rv-ic"
                        href={r.url ?? (r.source === "yelp" ? YELP_URL : GOOGLE_URL)}
                        target="_blank"
                        rel="noopener"
                        aria-label={`Read this review on ${r.source === "yelp" ? "Yelp" : "Google"} (opens in a new tab)`}
                      >
                        <SourceIcon source={r.source} size={16} />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className="pdx-sec" id="how">
            <div className="pdx-wrap">
              <div className="pdx-how">
                <div className="pdx-how-txt">
                  <h2 className="pdx-sec-h">How Your Portland Move Works</h2>
                  <ol className="pdx-steps">
                    {STEPS.map((s) => (
                      <li className="pdx-step" key={s.title}>
                        <h3>{nb(s.title)}</h3>
                        <p>{nb(s.text)}</p>
                      </li>
                    ))}
                  </ol>
                </div>
                <figure className="pdx-how-img">
                  <Image
                    src="/images/service-commercial.webp"
                    alt="GOAT Movers crew loading a wrapped mattress and boxes into the truck"
                    width={1600}
                    height={935}
                    sizes="(max-width: 991px) 100vw, 40vw"
                  />
                </figure>
              </div>
            </div>
          </section>

          <section className="pdx-sec" id="faq">
            <div className="pdx-wrap pdx-faq-grid">
              <div>
                <h2 className="pdx-sec-h">Frequently Asked Questions</h2>
                <p className="pdx-sec-sub">
                  Still not sure? Call{" "}
                  <a href={tel}>
                    <b>{telText}</b>
                  </a>{" "}
                  {nb("and ask us anything.")}
                </p>
              </div>
              <div className="pdx-faq">
                {FAQ.map((f) => (
                  <details key={f.q}>
                    <summary>{nb(f.q)}</summary>
                    <p>{nb(f.a)}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>

          <section className="pdx-sec" id="area" style={{ paddingTop: 0 }}>
            <div className="pdx-wrap">
              <h2 className="pdx-sec-h">{nb("Portland and Vancouver, WA")}</h2>
              <p className="pdx-sec-sub">
                {nb(
                  "From the Pearl District to Sellwood, the West Side suburbs, and across the river to Vancouver, WA.",
                )}
              </p>
              <ul className="pdx-area">
                {AREAS.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </div>
          </section>

          <section className="pdx-sec" style={{ paddingTop: 0 }}>
            <div className="pdx-wrap">
              <div className="pdx-bcta">
                <div className="pdx-bcta-txt">
                  <h2>{nb("Planning a Move in Portland?")}</h2>
                  <p>{nb("Tell us your date and addresses, and we'll call you with your quote.")}</p>
                  <div className="pdx-bcta-btns">
                    <a className="pdx-btn" href="#quote">
                      Get My Free Quote
                    </a>
                    <a className="pdx-btn pdx-btn-ghost" href={tel}>
                      Call {telText}
                    </a>
                  </div>
                </div>
                <div className="pdx-bcta-img">
                  {/* The real size of the file. The sample declared 1080x720 for this
                      5:3 photo, and the block changed height when it loaded. */}
                  <Image
                    src="/images/cta-portland.webp"
                    alt=""
                    width={1619}
                    height={971}
                    sizes="(max-width: 991px) 100vw, 50vw"
                  />
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>

      <PortlandFooter />

      {/* Phones only: Call Now / Free Quote, shown once the hero form is behind. */}
      <div className="pdx-bbar" id="bbar">
        <a className="pdx-btn" href={tel}>
          <PhoneGlyph />
          Call Now
        </a>
        <a className="pdx-btn pdx-btn-ghost" href="#quote">
          Free Quote
        </a>
      </div>

      <PortlandBehaviors />
    </div>
  );
}
