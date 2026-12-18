# Contributing

Thanks for helping. Bug reports, ideas and pull requests are all welcome.

## Setup

```sh
git clone https://github.com/EncrivoLabs/encrivo-snow.git
cd encrivo-snow
npm install
npm run dev       # rebuilds dist/ as you edit
```

To see your changes, build the demo and serve it:

```sh
npm run build:demo
npx serve site    # then open http://localhost:3000
```

## Before opening a pull request

```sh
npm run check     # typecheck, tests and build
```

- Keep the core free of dependencies. React stays an optional peer dependency.
- Anything a site might want to change belongs in `SnowOptions`, with a default that keeps today's behaviour.
- Add a line to `CHANGELOG.md` under a new "Unreleased" heading.

## Layout

| File | What it does |
| --- | --- |
| `src/snow.ts` | `createSnow()`: the canvas, the switch, the visitor's choice, the season |
| `src/engine.ts` | The animation: flakes, piles, melting, gusts and shake |
| `src/surfaces.ts` | Finding where snow rests on an element or an SVG outline |
| `src/crystal.ts` | Drawing the random six-armed crystals |
| `src/styles.ts` | The styles added to the page |
| `src/react.tsx` | `<Snowfall />` and `useSnowfall()` |

## Releasing (maintainers)

```sh
npm version patch         # or minor; add notes to CHANGELOG.md first
git push --follow-tags    # CI checks the tag and creates a GitHub release
npm publish               # publishes @encrivolabs/snow, asks for your 2FA code
```
