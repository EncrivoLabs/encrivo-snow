import { between, drawCrystal, SPRITE } from "./crystal";
import type { ResolvedOptions } from "./options";
import { buildSurface, COL, type Surface } from "./surfaces";

/** Snow knocked loose (by a click or a fast scroll) is capped at this many flakes. */
const LOOSE = 160;
/** How far the cursor's warmth reaches, in CSS pixels. */
const WARMTH = 110;
/** A click sends out a gust this wide. */
const GUST = 280;

type Flake = {
  design: number;
  x: number;
  y: number;
  /** Width on screen, in CSS pixels */
  size: number;
  /** Fall speed, in pixels per second */
  speed: number;
  /** Extra movement from the cursor, gusts and being knocked loose */
  vx: number;
  vy: number;
  /** Sideways swing: how far it reaches and where in the swing it is */
  sway: number;
  phase: number;
  /** Turning in the plane of the screen, and tumbling towards the viewer */
  angle: number;
  spin: number;
  tumble: number;
  tumbleSpeed: number;
  alpha: number;
  /** Whether it settles on what it lands on; far-off flakes fall behind */
  lands: boolean;
  /** Knocked off a pile: it is not replaced once it leaves the screen */
  loose: boolean;
};

/**
 * Runs the snow on a full-screen canvas until the returned function is
 * called, which stops it and removes every listener.
 */
export function runSnow(canvas: HTMLCanvasElement, o: ResolvedOptions): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const crystals = Array.from({ length: Math.max(1, o.designs) }, () => drawCrystal(o.colors));
  const flakes: Flake[] = [];
  const surfaces = new Map<Element, Surface>();
  let width = 0;
  let height = 0;
  let dpr = 1;
  let frame = 0;
  let before = performance.now();
  let count = 0;
  let looseCount = 0;
  let checks = 0;

  // The cursor, when there is a mouse over the page
  let mouseX = -9999;
  let mouseY = -9999;
  // How hard the page is being shaken by scrolling, 0 to 1
  let shake = 0;
  let lastScroll = window.scrollY;
  let lastScrollAt = performance.now();

  /** A new flake somewhere across the screen, at the given height. */
  const makeFlake = (y: number): Flake => {
    // 0 is far away (small, slow, faint), 1 is close
    const depth = Math.random() ** 1.6;
    return {
      design: Math.floor(Math.random() * crystals.length),
      x: Math.random() * width,
      y,
      size: o.size[0] + depth * (o.size[1] - o.size[0]),
      speed: o.speed[0] + depth * (o.speed[1] - o.speed[0]),
      vx: 0,
      vy: 0,
      sway: 10 + Math.random() * 26,
      phase: Math.random() * Math.PI * 2,
      angle: Math.random() * Math.PI * 2,
      spin: between(-0.7, 0.7),
      tumble: Math.random() * Math.PI * 2,
      tumbleSpeed: between(0.4, 1.3),
      alpha: 0.5 + depth * 0.45,
      lands: o.piles && depth > 0.2 && Math.random() < 0.85,
      loose: false,
    };
  };

  /** A small flake knocked off a pile, thrown with the given speed. */
  const looseFlake = (x: number, y: number, vx: number, vy: number): Flake => ({
    ...makeFlake(y),
    x,
    size: between(7, 13),
    speed: 30,
    vx,
    vy,
    sway: between(2, 8),
    spin: between(-3, 3),
    alpha: 0.9,
    lands: true,
    loose: true,
  });

  const resize = () => {
    const nextWidth = canvas.clientWidth;
    const nextHeight = canvas.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(nextWidth * dpr);
    canvas.height = Math.round(nextHeight * dpr);

    // Keep the flakes already falling, spread over the new size
    for (const flake of flakes) {
      flake.x *= nextWidth / (width || nextWidth);
      flake.y *= nextHeight / (height || nextHeight);
    }
    width = nextWidth;
    height = nextHeight;

    count = Math.min(o.maxFlakes, Math.round((width * height) / o.density));
    let kept = 0;
    for (let i = 0; i < flakes.length; i++) {
      if (flakes[i].loose || kept++ < count) continue;
      flakes.splice(i--, 1);
    }
    while (kept++ < count) flakes.push(makeFlake(Math.random() * height));
  };

  /** Finds the elements snow can settle on; pages change, so it runs often. */
  const findSurfaces = () => {
    if (!o.piles) return;
    const found = new Set(document.querySelectorAll(o.selector));
    for (const el of surfaces.keys()) if (!found.has(el)) surfaces.delete(el);
    for (const el of found) {
      const rect = el.getBoundingClientRect();
      const known = surfaces.get(el);
      // New, or resized (which would put the snow in the wrong place)
      if (!known || Math.abs(known.width - rect.width) > 1) {
        if (rect.width > 0) surfaces.set(el, buildSurface(el, rect, o.pileHeight));
      }
    }
  };

  /** Whether a point on the element is in view, not covered by something. */
  const visibleAt = (surface: Surface, i: number) => {
    const x = surface.left + (i + 0.5) * COL;
    const y = surface.top + surface.rest[i] + 2;
    if (x < 0 || x > width || y < 0 || y > height) return false;
    const hit = document.elementFromPoint(x, y);
    return !!hit && surface.el.contains(hit);
  };

  /**
   * Works out which of an element's piles can be seen. Each pile is tested
   * at both ends and the middle, and shows only if all three are clear.
   */
  const lookAt = (surface: Surface) => {
    surface.shown = false;
    const offscreen = surface.top < -300 || surface.top > height + 40;
    surface.runs.forEach(([first, last], run) => {
      const clear =
        !offscreen &&
        visibleAt(surface, first + ((last - first) >> 2)) &&
        visibleAt(surface, (first + last) >> 1) &&
        visibleAt(surface, last - ((last - first) >> 2));
      surface.seen[run] = clear ? 1 : 0;
      if (clear) surface.shown = true;
    });
  };

  /** Whether the pile at this column can be seen. */
  const seenAt = (surface: Surface, i: number) => {
    const run = surface.runOf[i];
    return run >= 0 && surface.seen[run] === 1;
  };

  /** Takes snow off a stretch of pile and throws it as loose flakes. */
  const shed = (surface: Surface, i: number, amount: number, vx: number, vy: number) => {
    const taken = Math.min(surface.pile[i], amount);
    if (taken <= 0) return;
    for (let j = Math.max(0, i - 2); j <= Math.min(surface.pile.length - 1, i + 2); j++) {
      surface.pile[j] = Math.max(0, surface.pile[j] - taken);
    }
    if (looseCount >= LOOSE) return;
    looseCount++;
    const x = surface.left + (i + 0.5) * COL;
    const y = surface.top + surface.rest[i] - surface.pile[i] - 2;
    flakes.push(looseFlake(x, y, vx, vy));
  };

  /** Settles a flake onto a pile, spread into a soft mound. */
  const settle = (surface: Surface, i: number, flake: Flake) => {
    const reach = Math.max(3, Math.round((flake.size * 0.45) / COL));
    const amount = flake.size * 0.28;
    for (let j = -reach; j <= reach; j++) {
      const c = i + j;
      if (c < 0 || c >= surface.pile.length || Number.isNaN(surface.rest[c])) continue;
      const t = j / reach;
      surface.pile[c] = Math.min(surface.room[c], surface.pile[c] + amount * Math.exp(-t * t * 3));
    }
  };

  const tick = (now: number) => {
    // Capped, so flakes do not leap after the tab has been in the background
    const dt = Math.min(0.1, (now - before) / 1000);
    before = now;

    // Where every surface is now; scrolling and sticky elements move them
    const showing: Surface[] = [];
    // While the page scrolls, what covers what changes quickly, so look
    // every other frame; otherwise every twelfth is enough
    const scrolling = now - lastScrollAt < 300;
    const recheck = checks++ % (scrolling ? 2 : 12) === 0;
    for (const surface of surfaces.values()) {
      if (!surface.ready) continue;
      const rect = surface.el.getBoundingClientRect();
      surface.left = rect.left;
      surface.top = rect.top;
      if (recheck) lookAt(surface);
      if (surface.shown) showing.push(surface);
    }

    shake *= Math.exp(-dt * 4);

    for (const surface of showing) {
      const { pile, room, rest } = surface;

      // Shapes get a first dusting of snow as they come into view
      if (surface.dusted < 1) {
        surface.dusted = Math.min(1, surface.dusted + dt / 2.5);
        const ease = 1 - (1 - surface.dusted) ** 3;
        for (let i = 0; i < pile.length; i++) {
          if (Number.isNaN(rest[i])) continue;
          const lumpy = 0.7 + 0.3 * Math.sin(i * 0.37) * Math.sin(i * 0.11);
          pile[i] = Math.max(pile[i], room[i] * 0.5 * lumpy * ease);
        }
      }

      const nearTop = o.cursor && mouseY > surface.top - 80 && mouseY < surface.top + 300;
      for (let i = 0; i < pile.length; i++) {
        if (pile[i] <= 0) continue;
        let melt = o.melt;
        // Under the warm cursor, snow melts fast
        if (nearTop) {
          const dx = Math.abs(surface.left + (i + 0.5) * COL - mouseX);
          const dy = Math.abs(surface.top + rest[i] - mouseY);
          if (dx < 46 && dy < 60) melt += 22 * (1 - dx / 46) * (1 - dy / 60);
        }
        pile[i] = Math.max(0, pile[i] - melt * dt);
      }

      // A fast scroll shakes snow loose
      if (shake > 0.05) {
        for (let i = 0; i < pile.length; i += 4) {
          if (pile[i] > 1.2 && seenAt(surface, i) && Math.random() < shake * dt * 5) {
            shed(surface, i, 1.4, between(-50, 50), between(-20, 40));
          }
        }
      }
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // The piles: white mounds, shaded towards the base so they still read
    // as snow on white pages
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.strokeStyle = o.pileColors.outline;
    ctx.lineWidth = 1;
    ctx.lineJoin = "round";
    ctx.shadowColor = "rgba(50, 90, 140, 0.35)";
    ctx.shadowBlur = 5;
    ctx.shadowOffsetY = 1.5;
    for (const surface of showing) {
      const { pile, rest, left, top } = surface;
      for (const [run, [first, last]] of surface.runs.entries()) {
        if (!surface.seen[run]) continue;
        let tallest = 0;
        for (let i = first; i <= last; i++) tallest = Math.max(tallest, pile[i]);
        if (tallest < 0.4) continue;
        const base = top + rest[first];
        const shade = ctx.createLinearGradient(0, base - tallest, 0, base);
        shade.addColorStop(0, o.pileColors.top);
        shade.addColorStop(0.45, o.pileColors.middle);
        shade.addColorStop(1, o.pileColors.bottom);
        ctx.fillStyle = shade;
        const outline = new Path2D();
        outline.moveTo(left + first * COL, top + rest[first]);
        for (let i = first; i <= last; i++) {
          outline.lineTo(left + (i + 0.5) * COL, top + rest[i] - pile[i]);
        }
        outline.lineTo(left + (last + 1) * COL, top + rest[last]);
        const filled = new Path2D(outline);
        for (let i = last; i >= first; i--) {
          filled.lineTo(left + (i + 0.5) * COL, top + rest[i]);
        }
        filled.closePath();
        ctx.fill(filled);
        ctx.stroke(outline);
      }
    }
    ctx.shadowColor = "transparent";

    // The falling flakes
    for (let i = 0; i < flakes.length; i++) {
      const flake = flakes[i];
      const prevY = flake.y;

      // The warm cursor pushes flakes away
      if (o.cursor) {
        const drawnX = flake.x + Math.sin(flake.phase) * flake.sway;
        const dx = drawnX - mouseX;
        const dy = flake.y - mouseY;
        const away = dx * dx + dy * dy;
        if (away < WARMTH * WARMTH && away > 1) {
          const distance = Math.sqrt(away);
          const push = (1 - distance / WARMTH) ** 2 * 1600 * dt;
          flake.vx += (dx / distance) * push;
          flake.vy += (dy / distance) * push;
          flake.angle += push * 0.004;
        }
      }
      const drag = Math.exp(-dt * 1.6);
      flake.vx *= drag;
      flake.vy *= drag;

      flake.x += flake.vx * dt;
      flake.y += (flake.speed + flake.vy) * dt;
      flake.phase += dt * 0.9;
      flake.angle += flake.spin * dt;
      flake.tumble += flake.tumbleSpeed * dt;

      const x = flake.x + Math.sin(flake.phase) * flake.sway;

      // Off the screen: start again above it (loose flakes just go)
      if (flake.y - flake.size > height || x < -80 || x > width + 80) {
        if (flake.loose) {
          flakes.splice(i--, 1);
          looseCount--;
        } else if (flake.y - flake.size > height) {
          flakes[i] = makeFlake(-flake.size);
        } else {
          flake.x = x < 0 ? flake.x + width + 120 : flake.x - width - 120;
        }
        continue;
      }

      // Landed on something?
      if (flake.lands) {
        let landed = false;
        for (const surface of showing) {
          const col = Math.floor((x - surface.left) / COL);
          if (col < 0 || col >= surface.rest.length) continue;
          if (!seenAt(surface, col)) continue;
          const surfaceY = surface.top + surface.rest[col] - surface.pile[col];
          if (prevY <= surfaceY && flake.y >= surfaceY) {
            if (surface.pile[col] < surface.room[col] - 0.3) {
              settle(surface, col, flake);
              landed = true;
            }
            break;
          }
        }
        if (landed) {
          if (flake.loose) {
            flakes.splice(i--, 1);
            looseCount--;
          } else {
            flakes[i] = makeFlake(-flake.size);
          }
          continue;
        }
      }

      const scale = flake.size / SPRITE;
      // Tumbling flattens the flake one way, as if it tilts away and back
      const tilt = 0.45 + 0.55 * Math.abs(Math.cos(flake.tumble));
      const cos = Math.cos(flake.angle);
      const sin = Math.sin(flake.angle);
      ctx.setTransform(
        dpr * scale * cos,
        dpr * scale * sin,
        -dpr * scale * sin * tilt,
        dpr * scale * cos * tilt,
        dpr * x,
        dpr * flake.y,
      );
      ctx.globalAlpha = flake.alpha;
      ctx.drawImage(crystals[flake.design], -SPRITE / 2, -SPRITE / 2);
    }
    ctx.globalAlpha = 1;

    frame = requestAnimationFrame(tick);
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    mouseX = event.clientX;
    mouseY = event.clientY;
  };
  const onLeave = () => {
    mouseX = mouseY = -9999;
  };

  /** A click blows a gust: flakes scatter and piles nearby are blown off. */
  const onDown = (event: PointerEvent) => {
    if ((event.target as Element | null)?.closest?.("[data-snow-ignore]")) return;
    const cx = event.clientX;
    const cy = event.clientY;
    for (const flake of flakes) {
      const dx = flake.x + Math.sin(flake.phase) * flake.sway - cx;
      const dy = flake.y - cy;
      const distance = Math.hypot(dx, dy);
      if (distance > GUST || distance < 1) continue;
      const force = (1 - distance / GUST) * 520;
      flake.vx += (dx / distance) * force;
      flake.vy += (dy / distance) * force - force * 0.3;
      flake.spin += between(-4, 4);
    }
    for (const surface of surfaces.values()) {
      if (!surface.shown) continue;
      for (let i = 0; i < surface.pile.length; i += 3) {
        if (surface.pile[i] < 1 || !seenAt(surface, i)) continue;
        const x = surface.left + (i + 0.5) * COL;
        const dx = x - cx;
        const dy = surface.top + surface.rest[i] - cy;
        const distance = Math.hypot(dx, dy);
        if (distance > GUST * 0.6) continue;
        const force = 1 - distance / (GUST * 0.6);
        if (Math.random() < force * 0.8) {
          shed(
            surface,
            i,
            surface.pile[i] * force,
            Math.sign(dx || 1) * between(80, 260) * force,
            -between(60, 200) * force,
          );
        }
      }
    }
  };

  const onScroll = () => {
    const now = performance.now();
    const speed = Math.abs(window.scrollY - lastScroll) / Math.max(1, now - lastScrollAt);
    lastScroll = window.scrollY;
    lastScrollAt = now;
    // Above about 2.5 px per millisecond counts as a shake
    if (o.shake) shake = Math.max(shake, Math.min(1, (speed - 2.5) / 4));
  };

  resize();
  findSurfaces();
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  const finder = window.setInterval(findSurfaces, 1000);
  if (o.cursor) {
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
  }
  if (o.gust) window.addEventListener("pointerdown", onDown, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  frame = requestAnimationFrame(tick);

  return () => {
    sizes.disconnect();
    window.clearInterval(finder);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerdown", onDown);
    window.removeEventListener("scroll", onScroll);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    cancelAnimationFrame(frame);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };
}
