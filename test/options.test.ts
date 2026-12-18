import { describe, expect, it } from "vitest";
import { defaults, resolveOptions } from "../src/options";

describe("resolveOptions", () => {
  it("fills in the defaults", () => {
    const o = resolveOptions();
    expect(o.density).toBe(defaults.density);
    expect(o.colors).toEqual(defaults.colors);
    expect(o.toggle).toMatchObject({ position: "bottom-right", offset: 16 });
    expect(o.pileColors.top).toBe("#ffffff");
  });

  it("keeps what is given and ignores undefined", () => {
    const o = resolveOptions({ density: 5000, maxFlakes: undefined, pileColors: { top: "red" } });
    expect(o.density).toBe(5000);
    expect(o.maxFlakes).toBe(defaults.maxFlakes);
    expect(o.pileColors).toMatchObject({ top: "red", bottom: "#c9dbef" });
  });

  it("turns the switch off or customises it", () => {
    expect(resolveOptions({ toggle: false }).toggle).toBeNull();
    expect(resolveOptions({ toggle: { position: "top-left" } }).toggle).toMatchObject({
      position: "top-left",
      offset: 16,
    });
  });

  it("falls back to the default colors when given none", () => {
    expect(resolveOptions({ colors: [] }).colors).toEqual(defaults.colors);
  });
});
