"use client";

import confetti from "canvas-confetti";

const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function burst(colors: string[] = ["#10B981", "#8B5CF6", "#F59E0B", "#0EA5E9", "#F43F5E"]) {
  if (reduced()) return;
  confetti({ particleCount: 90, spread: 75, origin: { y: 0.65 }, colors, scalar: 0.9 });
}

export function celebrate(colors: string[] = ["#10B981", "#8B5CF6", "#F59E0B", "#0EA5E9", "#EC4899"]) {
  if (reduced()) return;
  const end = Date.now() + 1400;
  (function frame() {
    confetti({ particleCount: 4, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, colors });
    confetti({ particleCount: 4, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, colors });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
  setTimeout(() => confetti({ particleCount: 140, spread: 100, origin: { y: 0.55 }, colors }), 250);
}
