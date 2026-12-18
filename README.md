# @encrivolabs/snow

[![npm version](https://img.shields.io/npm/v/@encrivolabs/snow?color=5b86b5)](https://www.npmjs.com/package/@encrivolabs/snow)
[![npm downloads](https://img.shields.io/npm/dw/@encrivolabs/snow?color=5b86b5)](https://www.npmjs.com/package/@encrivolabs/snow)
[![bundle size](https://img.shields.io/bundlephobia/minzip/@encrivolabs/snow?label=gzipped&color=5b86b5)](https://bundlephobia.com/package/@encrivolabs/snow)
[![CI](https://github.com/EncrivoLabs/encrivo-snow/actions/workflows/ci.yml/badge.svg)](https://github.com/EncrivoLabs/encrivo-snow/actions/workflows/ci.yml)
[![TypeScript](https://img.shields.io/badge/types-included-5b86b5)](https://github.com/EncrivoLabs/encrivo-snow/blob/main/src/options.ts)
[![license](https://img.shields.io/npm/l/@encrivolabs/snow?color=5b86b5)](https://github.com/EncrivoLabs/encrivo-snow/blob/main/LICENSE)

**[npm](https://www.npmjs.com/package/@encrivolabs/snow)** · **[GitHub](https://github.com/EncrivoLabs/encrivo-snow)** · **[Changelog](https://github.com/EncrivoLabs/encrivo-snow/blob/main/CHANGELOG.md)** · **[Report a bug](https://github.com/EncrivoLabs/encrivo-snow/issues/new?template=bug_report.md)**

Snow that falls over your site and **settles on it**. Crystals pile up on your buttons, cards, nav and even the letters of your logo, then melt under the cursor.

For React and Next.js, with a framework-free core you can use on any page.

![Snow falling over a page and piling up on its buttons, cards and lettering](https://raw.githubusercontent.com/EncrivoLabs/encrivo-snow/main/.github/assets/preview.png)

- **Real crystals.** Every visit draws ten new six-armed designs. They spin, tumble and fall at different depths.
- **Snow that settles.** Mark an element with `data-snow` and snow piles up along its top edge. Mark an SVG logo with `data-snow="shape"` and it settles on each letter.
- **Playful.** The cursor is warm, so flakes drift away from it and piles melt under it. A click blows a gust. A fast scroll shakes the snow loose.
- **Polite.** It comes with an on/off switch that remembers the visitor's choice, starts off for anyone who asks for reduced motion, never takes clicks, and is hidden when printing.
- **Seasonal.** Set a `season` and it only shows up in December, for example, every year.
- **Small.** No dependencies, about 8 KB gzipped.

## Contents

- [Install](#install)
- [Next.js](#nextjs)
- [React](#react)
- [Without a framework](#without-a-framework)
- [Where snow settles](#where-snow-settles)
- [Options](#options)
- [Styling the switch](#styling-the-switch)
- [Accessibility](#accessibility) · [Performance](#performance) · [Browser support](#browser-support)

## Install

```sh
npm install @encrivolabs/snow
# or
pnpm add @encrivolabs/snow
yarn add @encrivolabs/snow
bun add @encrivolabs/snow
```

React 18 or newer is only needed if you use `@encrivolabs/snow/react`. The core has no dependencies.

## Next.js

Add `<Snowfall />` once to your root layout. It's a client component already, so a server layout can use it directly.

```tsx
// app/layout.tsx
import { Snowfall } from "@encrivolabs/snow/react";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Snowfall />
      </body>
    </html>
  );
}
```

Then mark where snow should settle (see [Where snow settles](#where-snow-settles)):

```tsx
<a href="/contact" className="button" data-snow>
  Start a project
</a>
```

### Snow only at Christmas

```tsx
<Snowfall season={{ from: [12, 1], until: [1, 7] }} />
```

From 1 December to 7 January, every year. Out of season it adds nothing to the page, so you can leave it in.

For a complete app, see [`examples/nextjs`](https://github.com/EncrivoLabs/encrivo-snow/tree/main/examples/nextjs).

### Hiding it on some pages

Pass `enabled={false}` to remove it. For example, to keep it out of an admin area:

```tsx
"use client";

import { usePathname } from "next/navigation";
import { Snowfall } from "@encrivolabs/snow/react";

export function SiteSnow() {
  const pathname = usePathname();
  return <Snowfall enabled={!pathname.startsWith("/admin")} />;
}
```

## React

It works the same in any React app (Vite, Remix, Gatsby and so on):

```tsx
import { Snowfall } from "@encrivolabs/snow/react";

export function App() {
  return (
    <>
      <Site />
      <Snowfall />
    </>
  );
}
```

### Your own switch

Use the hook to put the on/off control anywhere, and hide the built-in switch:

```tsx
import { useSnowfall } from "@encrivolabs/snow/react";

function SnowSwitch() {
  const snow = useSnowfall({ toggle: false });
  if (!snow.active) return null; // out of season
  return (
    <button onClick={snow.toggle} aria-pressed={snow.on}>
      {snow.on ? "Stop the snow" : "Let it snow"}
    </button>
  );
}
```

Use either `<Snowfall />` or `useSnowfall()`, not both, or you'll get two snowfalls.

## Without a framework

```js
import { createSnow } from "@encrivolabs/snow";

const snow = createSnow({ season: { from: [12, 1], until: [1, 7] } });

snow.toggle();   // on or off, remembered for the visitor
snow.destroy();  // fade out and remove everything
```

## Where snow settles

| Attribute | What it does |
| --- | --- |
| `data-snow` | Snow piles along the element's top edge, clear of rounded corners. |
| `data-snow="shape"` | Snow follows the outline of the `<svg>` inside, so it sits on each letter of a logo. |
| `data-snow-max="14"` | The tallest the pile on this element can grow, in pixels. |
| `data-snow-ignore` | Clicks on this element (and inside it) don't blow a gust. |

Snow only settles where the element can be seen. A pile hidden behind a sticky header or a modal isn't drawn, and it comes back when the element does. Sticky and moving elements carry their snow with them.

Snow can only settle on SVGs that render the same outside the page, so use `fill="currentColor"` or plain colors rather than CSS classes for their shapes.

## Options

Every option is optional. `<Snowfall />` takes them as props, and `createSnow()` and `useSnowfall()` take them as an object.

| Option | Default | What it does |
| --- | --- | --- |
| `colors` | pale blues | Colors of the crystals, as any CSS colors. |
| `density` | `15000` | One flake for this many square pixels of screen. Lower means more snow. |
| `maxFlakes` | `100` | Most flakes falling at once, however large the screen. |
| `designs` | `10` | How many different crystal designs to draw. |
| `size` | `[12, 38]` | Smallest and largest flake, in pixels. |
| `speed` | `[20, 65]` | Slowest and fastest fall, in pixels per second. |
| `piles` | `true` | Whether snow settles at all. |
| `pileHeight` | `9` | The tallest a pile grows, in pixels. |
| `melt` | `0.06` | How fast piles melt on their own, in pixels per second. |
| `pileColors` | white to icy blue | `{ top, middle, bottom, outline }` colors of settled snow. |
| `selector` | `"[data-snow]"` | Which elements snow settles on. |
| `cursor` | `true` | Flakes drift away from the cursor and piles melt under it. |
| `gust` | `true` | A click blows a gust. |
| `shake` | `true` | A fast scroll shakes snow off the piles. |
| `season` | `false` | `{ from: [month, day], until: [month, day] }` to snow only between those dates each year. |
| `toggle` | `true` | Show the on/off switch. `false` hides it, or pass `{ position, offset, label, className }`. |
| `storageKey` | `"encrivo-snow"` | Where the visitor's choice is saved in `localStorage`, or `false` not to save it. |
| `respectReducedMotion` | `true` | Start off for visitors who ask for reduced motion. They can still turn it on. |
| `zIndex` | `9999` | Stacking order of the snow. |
| `onChange` | | Called with `true` or `false` when the snow turns on or off. |
| `enabled` | `true` | React only. `false` removes the snow. |

For example, heavier snow in your brand colors with the switch top-left:

```tsx
<Snowfall
  density={9000}
  maxFlakes={160}
  colors={["#9ec5ff", "#c7dcff"]}
  toggle={{ position: "top-left", offset: 20 }}
/>
```

The React components start the snow again only when an option's value changes, so writing options inline is fine. `onChange` can change on every render without restarting it.

## Styling the switch

The switch is a 44 px round button. It has a frosted light look, and a dark one when the visitor's system is in dark mode. Restyle it with custom properties:

```css
:root {
  --encrivo-snow-toggle-bg: #101418;
  --encrivo-snow-toggle-border: transparent;
  --encrivo-snow-toggle-color: #9ec5ff;
  --encrivo-snow-toggle-color-off: #6b7280;
}
```

Or target `.encrivo-snow-toggle` (or your own `toggle.className`) directly. The built-in styles have zero specificity, so any rule of yours wins.

## Accessibility

- The switch is a real `<button>` with an accessible name and `aria-pressed`, and it can be reached and used from the keyboard.
- The snow canvas is hidden from screen readers and lets every click pass through.
- Visitors who ask for reduced motion start with the snow off. Their own choice always wins after that.

## Performance

- Each crystal is drawn once and then reused, and everything is drawn on a single canvas.
- The number of flakes scales with the screen, up to `maxFlakes`, and the pixel ratio is capped at 2.
- The animation pauses while the tab is hidden, and once the snow is turned off it stops completely.
- It's safe in server rendering: on the server it does nothing.

## Browser support

All current versions of Chrome, Edge, Firefox and Safari (anything with `ResizeObserver` and `Path2D`).

## Contributing

Bug reports, ideas and pull requests are welcome. See [CONTRIBUTING.md](https://github.com/EncrivoLabs/encrivo-snow/blob/main/CONTRIBUTING.md) to get set up, and the [changelog](https://github.com/EncrivoLabs/encrivo-snow/blob/main/CHANGELOG.md) for what's new.

## License

[MIT](https://github.com/EncrivoLabs/encrivo-snow/blob/main/LICENSE) © [Encrivo Labs](https://www.encrivolabs.com)

---

Made by **[Encrivo Labs](https://www.encrivolabs.com)**, a digital product studio. It started as the seasonal snow on [encrivolabs.com](https://www.encrivolabs.com). More open source at [github.com/EncrivoLabs](https://github.com/EncrivoLabs).
