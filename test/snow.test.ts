import { describe, expect, it, vi } from "vitest";
import { createSnow } from "../src/snow";
import { media } from "./setup";

const toggle = () => document.querySelector<HTMLButtonElement>(".encrivo-snow-toggle");
const canvas = () => document.querySelector("canvas.encrivo-snow-canvas");

describe("createSnow", () => {
  it("adds a canvas and a switch, and starts on", () => {
    const snow = createSnow();
    expect(canvas()).not.toBeNull();
    expect(toggle()?.getAttribute("aria-pressed")).toBe("true");
    expect(snow.on).toBe(true);
    expect(document.getElementById("encrivo-snow-styles")).not.toBeNull();
    snow.destroy();
  });

  it("turns off and remembers the choice", () => {
    const onChange = vi.fn();
    const snow = createSnow({ onChange });
    toggle()?.click();
    expect(snow.on).toBe(false);
    expect(toggle()?.getAttribute("aria-pressed")).toBe("false");
    expect(canvas()?.hasAttribute("data-off")).toBe(true);
    expect(localStorage.getItem("encrivo-snow")).toBe("off");
    expect(onChange).toHaveBeenLastCalledWith(false);
    snow.destroy();

    const again = createSnow();
    expect(again.on).toBe(false);
    again.destroy();
  });

  it("does not remember with storageKey false", () => {
    const snow = createSnow({ storageKey: false });
    snow.disable();
    expect(localStorage.length).toBe(0);
    snow.destroy();
  });

  it("starts off for visitors who ask for reduced motion", () => {
    media.reducedMotion = true;
    const snow = createSnow();
    expect(snow.on).toBe(false);
    snow.destroy();

    const anyway = createSnow({ respectReducedMotion: false });
    expect(anyway.on).toBe(true);
    anyway.destroy();
  });

  it("can leave the switch out", () => {
    const snow = createSnow({ toggle: false });
    expect(toggle()).toBeNull();
    snow.destroy();
  });

  it("places the switch in the corner asked for", () => {
    const snow = createSnow({ toggle: { position: "top-left", offset: 24, label: "Snow" } });
    const button = toggle()!;
    expect(button.style.top).toBe("24px");
    expect(button.style.left).toBe("24px");
    expect(button.getAttribute("aria-label")).toBe("Snow");
    snow.destroy();
  });

  it("does nothing out of season", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 6, 4));
    const snow = createSnow({ season: { from: [12, 1], until: [1, 7] } });
    expect(snow.active).toBe(false);
    expect(canvas()).toBeNull();
    expect(toggle()).toBeNull();
  });

  it("removes everything on destroy, after the fade", () => {
    vi.useFakeTimers();
    const snow = createSnow();
    snow.destroy();
    expect(toggle()).toBeNull();
    expect(canvas()).not.toBeNull();
    vi.advanceTimersByTime(800);
    expect(canvas()).toBeNull();
  });
});
