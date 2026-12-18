/** Each crystal is drawn once at this size, then scaled down as it falls. */
export const SPRITE = 128;

export const between = (low: number, high: number) => low + Math.random() * (high - low);
export const pick = <T>(items: readonly T[]) => items[Math.floor(Math.random() * items.length)];

/**
 * Draws one six-armed crystal. The arm, its side branches, its tip and the
 * centre are chosen at random, then repeated around the flake, so every
 * design is symmetric like real snow but no two designs match.
 */
export function drawCrystal(colors: readonly string[]): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SPRITE;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const R = SPRITE / 2 - 6;

  ctx.translate(SPRITE / 2, SPRITE / 2);
  ctx.strokeStyle = ctx.fillStyle = pick(colors);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = R * between(0.08, 0.12);

  // One arm's recipe, shared by all six arms
  const arm = between(0.82, 1);
  const spread = pick([Math.PI / 3, Math.PI / 4, Math.PI / 3.6]);
  const branchCount = pick([1, 2, 2, 3, 3]);
  const branches = Array.from({ length: branchCount }, (_, i) => {
    const at = 0.3 + ((i + between(0.2, 0.8)) / branchCount) * 0.42;
    return { at, length: R * between(0.16, 0.36) * (1.15 - at * 0.6) };
  });
  const tip = pick(["none", "dot", "fork", "diamond"] as const);
  const centre = pick(["hexagon", "dot", "ring", "star"] as const);

  for (let k = 0; k < 6; k++) {
    ctx.save();
    ctx.rotate((k * Math.PI) / 3);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -R * arm);
    for (const branch of branches) {
      const y = -R * branch.at;
      const dx = Math.sin(spread) * branch.length;
      const dy = Math.cos(spread) * branch.length;
      ctx.moveTo(0, y);
      ctx.lineTo(dx, y - dy);
      ctx.moveTo(0, y);
      ctx.lineTo(-dx, y - dy);
    }
    if (tip === "fork") {
      const y = -R * arm * 0.86;
      ctx.moveTo(0, y);
      ctx.lineTo(R * 0.1, y - R * 0.12);
      ctx.moveTo(0, y);
      ctx.lineTo(-R * 0.1, y - R * 0.12);
    }
    ctx.stroke();

    if (tip === "dot") {
      ctx.beginPath();
      ctx.arc(0, -R * arm, ctx.lineWidth * 0.9, 0, Math.PI * 2);
      ctx.fill();
    } else if (tip === "diamond") {
      const y = -R * arm * 0.82;
      const w = R * 0.07;
      ctx.beginPath();
      ctx.moveTo(0, y + w * 1.6);
      ctx.lineTo(w, y);
      ctx.lineTo(0, y - w * 1.6);
      ctx.lineTo(-w, y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.beginPath();
  if (centre === "hexagon" || centre === "star") {
    const r = R * (centre === "hexagon" ? 0.2 : 0.26);
    for (let k = 0; k < 6; k++) {
      // The star's points sit between the arms
      const a = (k * Math.PI) / 3 + (centre === "star" ? Math.PI / 6 : 0);
      if (k === 0) ctx.moveTo(Math.sin(a) * r, -Math.cos(a) * r);
      else ctx.lineTo(Math.sin(a) * r, -Math.cos(a) * r);
    }
    ctx.closePath();
    ctx.stroke();
  } else if (centre === "ring") {
    ctx.arc(0, 0, R * 0.16, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.arc(0, 0, R * 0.1, 0, Math.PI * 2);
    ctx.fill();
  }

  return canvas;
}
