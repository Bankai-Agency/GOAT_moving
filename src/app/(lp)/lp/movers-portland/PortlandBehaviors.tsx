"use client";

import { useEffect } from "react";
import { prefersReducedMotion, sliderDrag } from "./shared";

/* Page-level behaviour of /lp/movers-portland, ported from the client's
   sample script. It renders nothing: it works on the server-rendered
   markup by id (#nav, #bbar, #quote, #rv-track).

   - The header hides on scroll down and returns on scroll up.
   - The phone bottom bar (Call Now / Free Quote) appears once the hero
     form is behind, and hides while a field has the focus (keyboard up)
     or the form is on screen.
   - Every "quote" button scrolls to the form on this page, flashes its
     frame and points at the first empty field.
   - The arrows page through the reviews. */
export function PortlandBehaviors() {
  useEffect(() => {
    const nav = document.getElementById("nav");
    const bbar = document.getElementById("bbar");
    const card = document.getElementById("quote");
    const page = nav?.closest<HTMLElement>(".pdx-page");
    if (!nav || !bbar || !card || !page) return;

    let lastY = window.scrollY;
    let raf = 0;
    let typing = false;
    const timers = new Set<number>();
    const later = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
      return id;
    };

    /* One pass per frame: all layout reads first, then the writes. */
    const frame = () => {
      raf = 0;
      const y = window.scrollY;
      const delta = y - lastY;
      const rect = card.getBoundingClientRect();
      const navHeight = nav.offsetHeight;
      const viewport = window.innerHeight;
      let off = nav.classList.contains("pdx-is-off");
      if (!sliderDrag.active) {
        if (y < 120 || delta < -6) off = false;
        else if (delta > 6) off = true;
      }
      lastY = y;
      const formBehind = rect.bottom < 80;
      const formOnScreen = rect.top < viewport - 60 && rect.bottom > 80;

      nav.classList.toggle("pdx-is-off", off);
      bbar.classList.toggle("pdx-on", formBehind && !typing && !formOnScreen);
      /* The sticky price row of the calculator sits right under the header. */
      page.style.setProperty("--top", off ? "0px" : navHeight + "px");
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const onFocusIn = (e: FocusEvent) => {
      if (e.target instanceof Element && e.target.matches("input,select,textarea")) {
        typing = true;
        frame();
      }
    };
    const onFocusOut = () => {
      typing = false;
      later(frame, 60);
      later(frame, 400);
    };

    /* Every quote button leads to the form on this page. */
    const onQuoteClick = (e: MouseEvent) => {
      if (!(e.target instanceof Element)) return;
      if (!e.target.closest('a[href="#quote"]')) return;
      e.preventDefault();

      const step =
        Array.from(card.querySelectorAll<HTMLElement>("#qs1,#qs2,#qs3")).find((s) => !s.hidden) ??
        card;
      const fields = Array.from(
        step.querySelectorAll<HTMLInputElement | HTMLSelectElement>(
          "input:not([type=hidden]),select",
        ),
      ).filter((f) => f.offsetParent !== null);
      const target = fields.find((f) => !f.value) ?? fields[0];
      const desktop = window.innerWidth >= 992;
      /* `instant`, not `auto`: the site sets scroll-behavior: smooth on <html>. */
      card.scrollIntoView({
        behavior: prefersReducedMotion() ? "instant" : "smooth",
        block: desktop ? "center" : "start",
      });

      let done = false;
      let idleTimer = 0;
      const arrived = () => {
        const r = card.getBoundingClientRect();
        return desktop
          ? Math.abs(r.top + r.height / 2 - window.innerHeight / 2) < 16
          : Math.abs(r.top - (nav.offsetHeight + 16)) < 24 ||
              (r.top >= 0 && r.top < nav.offsetHeight + 40);
      };
      const onIdle = () => {
        window.clearTimeout(idleTimer);
        idleTimer = window.setTimeout(() => {
          if (arrived()) finish();
        }, 120);
      };
      const highlight = () => {
        window.removeEventListener("scroll", onIdle);
        card.classList.remove("pdx-is-flash");
        void card.offsetWidth; // restart the animation
        card.classList.add("pdx-is-flash");
        if (!target) return;
        /* On touch screens the keyboard is left closed. */
        if (!window.matchMedia("(pointer:coarse)").matches) target.focus({ preventScroll: true });
        target.classList.add("pdx-is-ping");
        const clear = () => {
          target.classList.remove("pdx-is-ping");
          target.removeEventListener("input", clear);
        };
        target.addEventListener("input", clear);
        later(clear, 2600);
      };
      function finish() {
        if (done) return;
        done = true;
        window.removeEventListener("scrollend", finish);
        highlight();
      }
      if ("onscrollend" in window) window.addEventListener("scrollend", finish, { once: true });
      else (window as Window).addEventListener("scroll", onIdle, { passive: true });
      later(finish, 1400);
    };

    const onArrowClick = (e: MouseEvent) => {
      if (!(e.target instanceof Element)) return;
      const button = e.target.closest<HTMLButtonElement>(".pdx-rv-arrows button");
      const track = document.getElementById("rv-track");
      const firstCard = track?.querySelector<HTMLElement>(".pdx-rv");
      if (!button || !track || !firstCard) return;
      track.scrollBy({
        left: (firstCard.offsetWidth + 20) * Number(button.dataset.d),
        behavior: prefersReducedMotion() ? "instant" : "smooth",
      });
    };

    const viewport = window.visualViewport;
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    viewport?.addEventListener("resize", schedule);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    document.addEventListener("click", onQuoteClick, true);
    document.addEventListener("click", onArrowClick);
    frame();

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      viewport?.removeEventListener("resize", schedule);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("click", onQuoteClick, true);
      document.removeEventListener("click", onArrowClick);
      if (raf) cancelAnimationFrame(raf);
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  return null;
}
