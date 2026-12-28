"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { createPortal } from "react-dom";
import {
  CircleHelp,
  ArrowLeft,
  ArrowRight,
  X,
  Compass,
  Check,
} from "lucide-react";
import { panelSteps } from "./panelTour.mjs";
import { start, guideFor } from "./guideSteps.mjs";

function findTarget(key) {
  if (!key) return null;
  const text = key.startsWith("=");
  const selector = text
    ? "main :is(button,a,h1,h2,h3,summary,label)"
    : key.startsWith("/")
      ? 'aside a[href="' + key + '"]'
      : key;
  return [...document.querySelectorAll(selector)].find(
    (el) =>
      el.getClientRects().length &&
      (!text ||
        el.textContent.trim().toLowerCase() === key.slice(1).toLowerCase()),
  );
}
export default function ShopGuide({ studio = false, user }) {
  const path = usePathname();
  const [tour, open] = useState(null);
  const storageKey =
    user?.id && user.shop_id
      ? "swiftpos:panel-tour:" + user.shop_id + ":" + user.id
      : null;
  useLayoutEffect(() => {
    open(null);
    if (studio || path !== "/dashboard" || !storageKey || user.role !== "owner")
      return;
    try {
      if (!localStorage.getItem(storageKey)) launch();
    } catch {}
  }, [path, storageKey, studio]);
  function launch() {
    const tab = document.querySelector(
      "main [data-guide-tab][aria-pressed=true]",
    )?.dataset.guideTab;
    const sessionGate = path === "/pos" && findTarget("=Open Cashier Session");
    const steps = sessionGate
      ? [
          [
            "Start your shift",
            "Check the cashier name and count the cash already in the till before taking a sale.",
            "=Open Cashier Session",
          ],
          [
            "Enter the opening float",
            "Enter the amount you counted. Use zero if the drawer starts empty. This amount is separate from sales.",
            "main form input",
          ],
          [
            "Open the register",
            "Close this guide, check your amount and choose Open Session. Open Guide again for a walkthrough of the register.",
            "=Open Session",
          ],
        ]
      : guideFor(path, tab);
    const links = Array.from(
      document.querySelectorAll("#dashboard-menu aside a"),
    ).map((el) => ({
      href: el.getAttribute("href"),
      label: el.textContent.trim(),
    }));
    const tabs = studio ? [] : panelSteps(links);
    if (tabs.length)
      tabs.unshift([
        "Welcome to " + (user?.shops?.name || "your shop"),
        "Let’s explore your shop menu. Each step highlights one tab and explains when to use it. You can jump to any tab, or close the tour and replay it with Guide.",
      ]);
    open({ path, steps, tabs });
  }
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label="Guide"
        title="Step-by-step guide"
        onClick={launch}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-violet-50 p-2 text-xs font-semibold text-violet-700 hover:bg-violet-100 dark:bg-violet-500/15 dark:text-violet-300"
      >
        <CircleHelp size={17} />
        {!studio && <span className="hidden md:block">Guide</span>}
      </button>
      {tour &&
        tour.path === path &&
        createPortal(
          <Walkthrough
            key={path}
            tabs={tour.tabs}
            steps={tour.steps}
            studio={studio}
            dismiss={() => {
              if (storageKey && tour.tabs.length)
                try {
                  localStorage.setItem(storageKey, "seen");
                } catch {}
              open(null);
            }}
          />,
          document.body,
        )}
    </>
  );
}
function Walkthrough({ steps, studio, dismiss, tabs }) {
  const [basic, mode] = useState(false),
    [index, go] = useState(0);
  const dialog = useRef(null),
    panel = useRef(null),
    spot = useRef(null);
  const [menuTour, setMenuTour] = useState(tabs.length > 0);
  const sequence = menuTour ? tabs : basic ? start : steps;
  const [title, body, key] = sequence[index];
  const done = index === sequence.length - 1;
  useLayoutEffect(() => {
    const node = dialog.current;
    const original = document.activeElement;
    const positions = [
      ...document.querySelectorAll(
        "main,main form,main .studio-preview,aside nav",
      ),
    ]
      .filter(
        (el) =>
          el.scrollHeight > el.clientHeight &&
          el.clientHeight &&
          /auto|scroll/.test(getComputedStyle(el).overflowY),
      )
      .map((el) => [el, el.scrollTop]);
    node.showModal();
    return () => {
      node.close();
      for (const [el, top] of positions) el.scrollTop = top;
      original?.focus({ preventScroll: true });
    };
  }, []);
  useLayoutEffect(() => {
    if (!menuTour || !index) return;
    const menu = document.getElementById("dashboard-menu");
    const media = matchMedia("(max-width: 1023px)");
    function sync() {
      if (media.matches && !menu.open) {
        menu.show();
        menu.style.cssText = "position:fixed;inset:0 auto auto 0;z-index:9999;";
      } else if (!media.matches && menu.open) {
        menu.close();
        menu.removeAttribute("style");
      }
    }
    sync();
    media.addEventListener("change", sync);
    return () => {
      media.removeEventListener("change", sync);
      menu.close();
      menu.removeAttribute("style");
    };
  }, [menuTour, index > 0]);
  useLayoutEffect(() => {
    const card = panel.current,
      ring = spot.current;
    let target =
      findTarget(key) ||
      (key?.startsWith("/")
        ? findTarget('[aria-label="Open navigation"]')
        : null);
    function place() {
      const width = window.innerWidth,
        height = window.innerHeight;
      if (menuTour && key) {
        target = findTarget(key);
        const nav = target?.closest("nav");
        if (nav)
          nav.scrollTop +=
            target.getBoundingClientRect().top -
            nav.getBoundingClientRect().top -
            30;
      }
      const rect = target?.getBoundingClientRect();
      const w = card.offsetWidth,
        h = card.offsetHeight;
      let x = (width - w) / 2,
        y = (height - h) / 2;
      let lit = false;
      if (
        rect &&
        rect.bottom > 0 &&
        rect.top < height &&
        rect.width &&
        rect.height
      ) {
        const left = Math.max(5, rect.left - 5),
          right = Math.min(width - 5, rect.right + 5),
          top = Math.max(5, rect.top - 5),
          bottom = Math.min(height - 5, rect.bottom + 5);
        const clamp = (n, max) => Math.max(12, Math.min(n, max - 12));
        x = clamp((left + right - w) / 2, width - w);
        y = clamp((top + bottom - h) / 2, height - h);
        lit = true;
        if (menuTour && right + w + 28 <= width) x = right + 16;
        else if (bottom + h + 28 <= height) y = bottom + 16;
        else if (top >= h + 28) y = top - h - 16;
        else if (right + w + 28 <= width) x = right + 16;
        else if (left >= w + 28) x = left - w - 16;
        else lit = false;
        Object.assign(ring.style, {
          left: left + "px",
          top: top + "px",
          width: right - left + "px",
          height: bottom - top + "px",
        });
      }
      ring.hidden = !lit;
      dialog.current.style.background = lit
        ? "transparent"
        : "rgba(13,16,33,.66)";
      card.style.left = (lit ? x : (width - w) / 2) + "px";
      card.style.top = (lit ? y : (height - h) / 2) + "px";
    }
    if (target) {
      const r = target.getBoundingClientRect();
      if (r.top < 0 || r.bottom > innerHeight)
        target.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
    card.scrollTop = 0;
    place();
    const observer = new ResizeObserver(place);
    observer.observe(card);
    if (target) observer.observe(target);
    window.addEventListener("resize", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [index, basic, key, menuTour]);
  function next() {
    if (done) dismiss();
    else go(index + 1);
  }
  return (
    <dialog
      ref={dialog}
      aria-labelledby="guide-title"
      aria-describedby="guide-body"
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.target.tagName === "SELECT") return;
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          go(
            Math.max(
              0,
              Math.min(
                sequence.length - 1,
                index + (e.key === "ArrowRight" ? 1 : -1),
              ),
            ),
          );
        }
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-transparent p-0 backdrop:bg-transparent"
    >
      <div
        ref={spot}
        aria-hidden="true"
        className="fixed rounded-xl border-2 border-violet-400"
        style={{ boxShadow: "0 0 0 9999px rgba(13,16,33,.66)" }}
      />
      <section
        ref={panel}
        className="fixed w-[min(360px,calc(100vw-24px))] max-h-[calc(100dvh-24px)] overflow-auto overscroll-contain rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-2xl dark:border-white/15 dark:bg-zinc-900 dark:text-white"
      >
        <div className="flex items-center justify-between text-xs font-semibold text-violet-700 dark:text-violet-300">
          <span className="flex items-center gap-2">
            <Compass size={18} />
            {menuTour
              ? "Shop menu"
              : basic
                ? "Shop setup"
                : "Page guide"} · {index + 1} of {sequence.length}
          </span>
          <button aria-label="Close guide" className="p-1" onClick={dismiss}>
            <X size={18} />
          </button>
        </div>
        <div className="mt-3 flex gap-1">
          {sequence.map(([heading], i) => (
            <span
              key={i}
              className={
                "h-1 flex-1 rounded " +
                (i <= index ? "bg-violet-500" : "bg-slate-200 dark:bg-white/15")
              }
            />
          ))}
        </div>
        {menuTour && (
          <select
            aria-label="Jump to a tab"
            className="mt-3 w-full rounded-lg border border-slate-300 bg-transparent px-2 py-1 text-sm dark:bg-zinc-900"
            value={index}
            onChange={(e) => go(Number(e.target.value))}
          >
            {tabs.map(([name], i) => (
              <option key={i} value={i}>
                {i ? name : "Jump to a tab…"}
              </option>
            ))}
          </select>
        )}
        <div aria-live="polite" aria-atomic="true">
          <h2
            id="guide-title"
            className="mt-5 text-xl font-bold tracking-tight"
          >
            {title}
          </h2>
          <p
            id="guide-body"
            className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300"
          >
            {body}
          </p>
        </div>
        <div className="mt-5 flex items-center justify-between gap-2 text-sm font-semibold">
          <button
            className="flex items-center gap-1 py-2"
            onClick={() => (index ? go(index - 1) : dismiss())}
          >
            {index ? (
              <>
                <ArrowLeft size={16} />
                Back
              </>
            ) : (
              "Skip tour"
            )}
          </button>
          <button
            autoFocus
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-white hover:bg-violet-700"
            onClick={next}
          >
            {done ? (
              <>
                Finish
                <Check size={16} />
              </>
            ) : (
              <>
                {menuTour && !index ? "Start tour" : "Next"}
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </div>
        {!!tabs.length && (
          <button
            className="mt-3 w-full text-left text-xs font-semibold text-violet-700 dark:text-violet-300"
            onClick={() => {
              go(0);
              mode(false);
              setMenuTour(!menuTour);
            }}
          >
            {menuTour
              ? "Explain the current page instead"
              : "Explore the shop menu"}
          </button>
        )}
        {!menuTour && !studio && steps !== start && (
          <button
            onClick={() => {
              mode(!basic);
              go(0);
            }}
            className="mt-4 w-full border-t border-slate-200 pt-3 text-left text-xs font-semibold text-violet-700 dark:border-white/10 dark:text-violet-300"
          >
            {basic
              ? "Return to page guide"
              : "New here? Take the shop setup tour"}
          </button>
        )}
      </section>
    </dialog>
  );
}
