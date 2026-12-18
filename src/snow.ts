import { runSnow } from "./engine";
import { resolveOptions, type SnowOptions } from "./options";
import { inSeason } from "./season";
import { injectStyles, TOGGLE_ICON } from "./styles";

/** How long the canvas takes to fade out, plus a little to spare. */
const FADE = 700;

export type Snow = {
  /** Whether the snow is on right now. */
  readonly on: boolean;
  /** Whether it is in season (always true without a `season` option). */
  readonly active: boolean;
  enable(): void;
  disable(): void;
  toggle(): void;
  /** Fades the snow out and removes everything it added to the page. */
  destroy(): void;
};

const inert: Snow = {
  on: false,
  active: false,
  enable() {},
  disable() {},
  toggle() {},
  destroy() {},
};

/**
 * Starts snow falling over the whole page. Six-armed crystals spin and
 * tumble down and settle on the elements marked `data-snow`, building small
 * piles that melt away. The cursor is warm: flakes drift away from it and
 * piles melt under it. A click blows a gust, and a fast scroll shakes the
 * piles loose.
 *
 * Safe to call during server rendering, where it does nothing.
 */
export function createSnow(options: SnowOptions = {}): Snow {
  if (typeof window === "undefined" || typeof document === "undefined") return inert;
  const o = resolveOptions(options);
  if (!inSeason(o.season)) return inert;

  injectStyles();
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const readStored = (): boolean | null => {
    if (!o.storageKey) return null;
    try {
      const saved = localStorage.getItem(o.storageKey);
      if (saved === "on" || saved === "off") return saved === "on";
    } catch {}
    return null;
  };
  const fallback = () => !(o.respectReducedMotion && motion.matches);

  // The visitor's choice, kept here when the browser will not store it
  let chosen: boolean | null = readStored();
  let on = false;
  let destroyed = false;
  let stopRun: (() => void) | null = null;
  let fadeTimer = 0;

  const canvas = document.createElement("canvas");
  canvas.className = "encrivo-snow-canvas";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.zIndex = String(o.zIndex);
  canvas.toggleAttribute("data-off", true);
  document.body.appendChild(canvas);

  let button: HTMLButtonElement | null = null;
  if (o.toggle) {
    const { position, offset, label, className } = o.toggle;
    button = document.createElement("button");
    button.type = "button";
    button.className = `encrivo-snow-toggle ${className}`.trim();
    button.setAttribute("aria-label", label);
    button.setAttribute("data-snow-ignore", "");
    button.innerHTML = TOGGLE_ICON;
    const [vertical, horizontal] = position.split("-") as ["top" | "bottom", "left" | "right"];
    button.style[vertical] = `${offset}px`;
    button.style[horizontal] = `${offset}px`;
    button.style.zIndex = String(o.zIndex - 1);
    button.addEventListener("click", () => snow.toggle());
    document.body.appendChild(button);
  }

  const apply = (next: boolean) => {
    if (destroyed) return;
    const changed = next !== on;
    on = next;
    button?.setAttribute("aria-pressed", String(on));
    button?.setAttribute("title", on ? "Turn snow off" : "Turn snow on");
    canvas.toggleAttribute("data-off", !on);

    if (on) {
      // Turned back on mid fade-out: keep the snow that is still falling
      window.clearTimeout(fadeTimer);
      stopRun ??= runSnow(canvas, o);
    } else if (stopRun) {
      // Keep drawing while the canvas fades out, then stop
      window.clearTimeout(fadeTimer);
      fadeTimer = window.setTimeout(() => {
        stopRun?.();
        stopRun = null;
      }, FADE);
    }
    if (changed) o.onChange?.(on);
  };

  const choose = (next: boolean) => {
    chosen = next;
    if (o.storageKey) {
      try {
        localStorage.setItem(o.storageKey, next ? "on" : "off");
      } catch {}
    }
    apply(next);
  };

  // Another tab changed the choice, or the visitor changed their motion setting
  const onStorage = (event: StorageEvent) => {
    if (!o.storageKey || event.key !== o.storageKey) return;
    chosen = readStored();
    apply(chosen ?? fallback());
  };
  const onMotion = () => {
    if (chosen === null) apply(fallback());
  };
  window.addEventListener("storage", onStorage);
  motion.addEventListener("change", onMotion);

  const snow: Snow = {
    get on() {
      return on;
    },
    active: true,
    enable: () => choose(true),
    disable: () => choose(false),
    toggle: () => choose(!on),
    destroy() {
      if (destroyed) return;
      window.removeEventListener("storage", onStorage);
      motion.removeEventListener("change", onMotion);
      button?.remove();
      canvas.toggleAttribute("data-off", true);
      destroyed = true;
      window.clearTimeout(fadeTimer);
      const finish = () => {
        stopRun?.();
        stopRun = null;
        canvas.remove();
      };
      if (on) window.setTimeout(finish, FADE);
      else finish();
    },
  };

  apply(chosen ?? fallback());
  return snow;
}
