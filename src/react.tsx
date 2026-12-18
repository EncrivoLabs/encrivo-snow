import { useEffect, useRef, useState } from "react";
import type { SnowOptions } from "./options";
import { createSnow, type Snow } from "./snow";

export type SnowfallProps = SnowOptions & {
  /**
   * Set to false to remove the snow, for example on some routes. Default `true`.
   */
  enabled?: boolean;
};

/**
 * The options that change what is drawn, as a string, so the snow is only
 * started again when one of them really changes, not on every render.
 */
function optionsKey(options: SnowOptions) {
  const { onChange: _, ...rest } = options;
  return JSON.stringify(rest);
}

/**
 * Starts the snow while the component is mounted and returns its controls,
 * for building your own switch. Pass `toggle: false` to hide the built-in one.
 */
export function useSnowfall(options: SnowOptions = {}, enabled = true) {
  const [snow, setSnow] = useState<Snow | null>(null);
  const [on, setOn] = useState(false);
  const latest = useRef(options);
  latest.current = options;
  const key = optionsKey(options);

  useEffect(() => {
    if (!enabled) return;
    const created = createSnow({
      ...latest.current,
      onChange: (next) => {
        setOn(next);
        latest.current.onChange?.(next);
      },
    });
    setSnow(created);
    setOn(created.on);
    return () => {
      created.destroy();
      setSnow(null);
      setOn(false);
    };
  }, [key, enabled]);

  return {
    /** Whether the snow is on right now. */
    on,
    /** Whether it is in season and running in the browser. */
    active: snow?.active ?? false,
    enable: () => snow?.enable(),
    disable: () => snow?.disable(),
    toggle: () => snow?.toggle(),
  };
}

/**
 * Snow over the whole page. Put it once in your root layout. It renders
 * nothing itself: the canvas and the switch are added to the page directly.
 *
 * ```tsx
 * <Snowfall season={{ from: [12, 1], until: [1, 7] }} />
 * ```
 */
export function Snowfall({ enabled = true, ...options }: SnowfallProps) {
  useSnowfall(options, enabled);
  return null;
}

export default Snowfall;
