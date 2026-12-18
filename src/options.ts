/** A month and day, as `[month, day]` with January as 1. */
export type MonthDay = readonly [month: number, day: number];

export type TogglePosition = "bottom-right" | "bottom-left" | "top-right" | "top-left";

export type ToggleOptions = {
  /** Which corner the switch sits in. Default `"bottom-right"`. */
  position?: TogglePosition;
  /** Distance from the corner, in CSS pixels. Default `16`. */
  offset?: number;
  /** Accessible name for the switch. Default `"Snow effect"`. */
  label?: string;
  /** Extra class name for the switch, for your own styling. */
  className?: string;
};

export type PileColors = {
  /** The top of a pile. Default `"#ffffff"`. */
  top?: string;
  /** Halfway down. Default `"#f4f8fd"`. */
  middle?: string;
  /** The base, where it sits on the element. Default `"#c9dbef"`. */
  bottom?: string;
  /** The thin line along the top of a pile. Default `"rgba(110, 150, 196, 0.9)"`. */
  outline?: string;
};

export type SnowOptions = {
  /** Colors the crystals are drawn in, as any CSS color. Default pale winter blues. */
  colors?: string[];
  /** One flake for this many square pixels of screen. Default `15000`. */
  density?: number;
  /** Most flakes falling at once, however large the screen. Default `100`. */
  maxFlakes?: number;
  /** How many different crystal designs to draw. Default `10`. */
  designs?: number;
  /** Smallest and largest flake, in CSS pixels. Default `[12, 38]`. */
  size?: readonly [min: number, max: number];
  /** Slowest and fastest fall, in pixels per second. Default `[20, 65]`. */
  speed?: readonly [min: number, max: number];

  /** Whether snow settles on elements marked `data-snow`. Default `true`. */
  piles?: boolean;
  /** Tallest a pile grows, in CSS pixels. Elements can override it with `data-snow-max`. Default `9`. */
  pileHeight?: number;
  /** How fast piles melt on their own, in pixels per second. Default `0.06`. */
  melt?: number;
  /** Colors of the settled snow. */
  pileColors?: PileColors;
  /** Which elements snow settles on. Default `"[data-snow]"`. */
  selector?: string;

  /** The cursor is warm: flakes drift away from it and piles melt under it. Default `true`. */
  cursor?: boolean;
  /** A click blows a gust that scatters flakes and blows snow off piles. Default `true`. */
  gust?: boolean;
  /** A fast scroll shakes snow off the piles. Default `true`. */
  shake?: boolean;

  /**
   * Only snow between these dates, every year. `{ from: [12, 1], until: [1, 7] }`
   * runs from 1 December to 7 January. Default `false`: snow all year.
   */
  season?: { from: MonthDay; until: MonthDay } | false;
  /** Show a switch that turns the snow on and off. Default `true`. */
  toggle?: boolean | ToggleOptions;
  /** Where the visitor's on or off choice is remembered, or `false` not to. Default `"encrivo-snow"`. */
  storageKey?: string | false;
  /** Start off for visitors who ask for reduced motion. Default `true`. */
  respectReducedMotion?: boolean;
  /** Stacking order of the snow canvas. Default `9999`. */
  zIndex?: number;
  /** Called whenever the snow turns on or off. */
  onChange?: (on: boolean) => void;
};

export type ResolvedOptions = Required<Omit<SnowOptions, "toggle" | "pileColors" | "onChange">> & {
  toggle: Required<Omit<ToggleOptions, "className">> & { className: string } | null;
  pileColors: Required<PileColors>;
  onChange: ((on: boolean) => void) | null;
};

export const defaults = {
  colors: ["rgb(148, 180, 214)", "rgb(126, 164, 206)", "rgb(176, 204, 230)"],
  density: 15000,
  maxFlakes: 100,
  designs: 10,
  size: [12, 38],
  speed: [20, 65],
  piles: true,
  pileHeight: 9,
  melt: 0.06,
  selector: "[data-snow]",
  cursor: true,
  gust: true,
  shake: true,
  season: false,
  storageKey: "encrivo-snow",
  respectReducedMotion: true,
  zIndex: 9999,
} as const satisfies SnowOptions;

const defaultToggle = {
  position: "bottom-right",
  offset: 16,
  label: "Snow effect",
  className: "",
} as const;

const defaultPileColors = {
  top: "#ffffff",
  middle: "#f4f8fd",
  bottom: "#c9dbef",
  outline: "rgba(110, 150, 196, 0.9)",
} as const;

/** Fills in every option left out with its default. */
export function resolveOptions(options: SnowOptions = {}): ResolvedOptions {
  const defined = Object.fromEntries(
    Object.entries(options).filter(([, value]) => value !== undefined),
  ) as SnowOptions;
  const toggle = defined.toggle ?? true;
  return {
    ...defaults,
    ...defined,
    colors: defined.colors?.length ? defined.colors : [...defaults.colors],
    toggle: toggle === false ? null : { ...defaultToggle, ...(toggle === true ? {} : toggle) },
    pileColors: { ...defaultPileColors, ...defined.pileColors },
    onChange: defined.onChange ?? null,
  };
}
