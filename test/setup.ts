import { afterEach, vi } from "vitest";

/** jsdom has no matchMedia; tests set `reducedMotion` to choose the answer. */
export const media = { reducedMotion: false };

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: query.includes("reduce") && media.reducedMotion,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }),
});

// jsdom does not draw; the engine skips drawing without a 2D context
HTMLCanvasElement.prototype.getContext = (() => null) as never;

afterEach(() => {
  media.reducedMotion = false;
  localStorage.clear();
  document.body.innerHTML = "";
  vi.useRealTimers();
});
