const ID = "encrivo-snow-styles";

/**
 * The styles for the canvas and the switch, added to the page once. They sit
 * inside :where() so any rule of yours wins without needing !important, and
 * the switch's look comes from custom properties you can set anywhere.
 */
const CSS = `
:where(.encrivo-snow-canvas) {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  transition: opacity 0.6s ease;
}
:where(.encrivo-snow-canvas[data-off]) {
  opacity: 0;
}
:where(.encrivo-snow-toggle) {
  --encrivo-snow-ease: cubic-bezier(0.22, 1, 0.36, 1);
  position: fixed;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 1px solid var(--encrivo-snow-toggle-border, rgba(255, 255, 255, 0.9));
  border-radius: 999px;
  background: var(--encrivo-snow-toggle-bg, rgba(255, 255, 255, 0.78));
  box-shadow: 0 14px 30px -16px rgba(14, 14, 13, 0.4), 0 2px 6px rgba(14, 14, 13, 0.06);
  backdrop-filter: blur(14px) saturate(1.6);
  -webkit-backdrop-filter: blur(14px) saturate(1.6);
  color: var(--encrivo-snow-toggle-color, #5b86b5);
  cursor: pointer;
  transition: transform 0.3s var(--encrivo-snow-ease), color 0.2s ease, background 0.2s ease;
}
:where(.encrivo-snow-toggle:hover) {
  transform: translateY(-2px);
}
:where(.encrivo-snow-toggle:active) {
  transform: scale(0.94);
}
:where(.encrivo-snow-toggle:focus-visible) {
  outline: 2px solid var(--encrivo-snow-toggle-color, #5b86b5);
  outline-offset: 2px;
}
:where(.encrivo-snow-toggle[aria-pressed="false"]) {
  color: var(--encrivo-snow-toggle-color-off, #8a8f98);
}
:where(.encrivo-snow-toggle svg) {
  width: 22px;
  height: 22px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}
:where(.encrivo-snow-flake) {
  transform-origin: 12px 12px;
  transition: transform 0.6s var(--encrivo-snow-ease), opacity 0.2s ease;
}
:where(.encrivo-snow-toggle:hover .encrivo-snow-flake) {
  transform: rotate(60deg);
}
:where(.encrivo-snow-toggle[aria-pressed="false"] .encrivo-snow-flake) {
  opacity: 0.55;
}
:where(.encrivo-snow-slash) {
  stroke-dasharray: 23;
  stroke-dashoffset: 23;
  transition: stroke-dashoffset 0.35s var(--encrivo-snow-ease);
}
:where(.encrivo-snow-toggle[aria-pressed="false"] .encrivo-snow-slash) {
  stroke-dashoffset: 0;
}
@media (prefers-color-scheme: dark) {
  :where(.encrivo-snow-toggle) {
    border-color: var(--encrivo-snow-toggle-border, rgba(255, 255, 255, 0.14));
    background: var(--encrivo-snow-toggle-bg, rgba(28, 30, 34, 0.72));
    color: var(--encrivo-snow-toggle-color, #a9c6e8);
  }
}
@media (prefers-reduced-motion: reduce) {
  :where(.encrivo-snow-canvas, .encrivo-snow-toggle, .encrivo-snow-flake, .encrivo-snow-slash) {
    transition: none;
  }
}
@media print {
  :where(.encrivo-snow-canvas, .encrivo-snow-toggle) {
    display: none;
  }
}
`;

/** Adds the styles to the page, once however many snows are made. */
export function injectStyles() {
  if (document.getElementById(ID)) return;
  const style = document.createElement("style");
  style.id = ID;
  style.textContent = CSS;
  document.head.appendChild(style);
}

export const TOGGLE_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true">
  <g class="encrivo-snow-flake">
    <path d="M12 2.5v19M3.8 7.25l16.4 9.5M3.8 16.75l16.4-9.5" />
    <path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2M3.3 10.3l3.2-.6-1-3M20.7 13.7l-3.2.6 1 3M3.3 13.7l3.2.6-1 3M20.7 10.3l-3.2-.6 1-3" />
  </g>
  <path class="encrivo-snow-slash" d="M4 4l16 16" />
</svg>`;
