import type { KeyboardEvent } from "react";

/**
 * Arrow keys for an orders slider. The slider runs on a logarithmic scale and snaps to round numbers, so one native
 * step often rounds back to the same figure and the keyboard gets stuck. This moves to the next figure instead.
 */
export function nextOrders(value: number, by: number, toOrders: (t: number) => number, toSlider: (n: number) => number): number {
  const dir = Math.sign(by);
  let v = value;
  for (let left = Math.abs(by); left > 0; left--) {
    let t = toSlider(v);
    let n = v;
    while (n === v && (dir > 0 ? t < 1 : t > 0)) {
      t = Math.min(1, Math.max(0, t + dir * 0.001));
      n = toOrders(t);
      if (dir > 0 ? n < v : n > v) n = v; // rounding must never send it backwards
    }
    if (n === v) break;
    v = n;
  }
  return v;
}

const STEPS: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 };

export function orderKeys(e: KeyboardEvent<HTMLInputElement>, value: number, toOrders: (t: number) => number, toSlider: (n: number) => number, set: (n: number) => void) {
  let by = STEPS[e.key];
  if (!by) return; // Home and End already work
  if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && getComputedStyle(e.currentTarget).direction === "rtl") by = -by;
  e.preventDefault();
  set(nextOrders(value, by, toOrders, toSlider));
}
