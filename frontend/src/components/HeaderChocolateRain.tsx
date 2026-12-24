import { useEffect, useRef } from "react";
import { usePanda } from "@/components/mascot/PandaMascot";

interface ActiveDrop {
  el: HTMLDivElement;
  x: number;
  y: number;
  vy: number;
  size: number;
  wobble: number;
}

const MAX_ACTIVE_DROPS = 4;
const LANDS_TO_FILL = 8; // After 8 drops settle at the bottom, Panda sweeps it clean!
const MAX_PUDDLE_HEIGHT = 20; // px on desktop/mobile — visible & glossy without obstructing content

/**
 * Lightweight, 60fps GPU-composited chocolate droplets that detach from the
 * bottom edge of the header, fall smoothly all the way to the bottom edge of
 * the viewport, settle into a glossy chocolate puddle, and summon the Panda
 * mascot to walk left-to-right and wipe the floor clean once it fills up.
 *
 * Uses direct DOM transforms (zero React re-renders per frame, zero SVG filters)
 * so scrolling and interactions remain silky-smooth on mobile and desktop.
 */
export function HeaderChocolateRain({ active = true }: { active?: boolean }) {
  const { sweepClean } = usePanda();
  const layerRef = useRef<HTMLDivElement | null>(null);
  const puddleRef = useRef<HTMLDivElement | null>(null);
  const puddleInnerRef = useRef<HTMLDivElement | null>(null);
  const splashLayerRef = useRef<HTMLDivElement | null>(null);
  const sweepCleanRef = useRef(sweepClean);

  useEffect(() => {
    sweepCleanRef.current = sweepClean;
  }, [sweepClean]);

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const layer = layerRef.current;
    const puddle = puddleRef.current;
    const puddleInner = puddleInnerRef.current;
    const splashLayer = splashLayerRef.current;
    if (!layer || !puddle || !puddleInner || !splashLayer) return;

    let drops: ActiveDrop[] = [];
    let settledCount = 0;
    let cleaning = false;
    let cooldownUntil = 0;
    let nextSpawnAt = performance.now() + 900;
    let rafId = 0;
    let last = performance.now();

    const updatePuddleHeight = (levelRatio: number, wipePct = 0) => {
      const h = Math.round(Math.max(0, Math.min(1, levelRatio)) * MAX_PUDDLE_HEIGHT);
      puddle.style.height = `${h}px`;
      puddle.style.opacity = h > 0 ? "1" : "0";
      puddleInner.style.clipPath = `inset(0 0 0 ${Math.max(0, Math.min(100, wipePct))}%)`;
    };

    const spawnSplash = (x: number, puddleH: number) => {
      const dot = document.createElement("div");
      const w = 18 + Math.random() * 14;
      dot.style.cssText = `
        position: fixed;
        left: ${x - w / 2}px;
        bottom: ${Math.max(0, puddleH - 2)}px;
        width: ${w}px;
        height: 8px;
        border-radius: 9999px;
        background: radial-gradient(ellipse at 50% 35%, #ffd2a6 0%, #a4501f 42%, #4f1f0b 100%);
        transform: scale(0.4, 0.5);
        opacity: 0.95;
        transition: transform 320ms ease-out, opacity 360ms ease-out;
        pointer-events: none;
        will-change: transform, opacity;
      `;
      splashLayer.appendChild(dot);
      requestAnimationFrame(() => {
        dot.style.transform = "scale(1.65, 1.15) translateY(-4px)";
        dot.style.opacity = "0";
      });
      window.setTimeout(() => dot.remove(), 400);
    };

    const spawnDrop = () => {
      const header = document.querySelector("header");
      const headerBottom = header
        ? Math.max(48, Math.round(header.getBoundingClientRect().bottom))
        : 108;
      const vw = window.innerWidth;
      const margin = Math.min(36, vw * 0.08);
      const x = margin + Math.random() * Math.max(40, vw - margin * 2);
      const size = window.innerWidth < 640 ? 9 + Math.random() * 3 : 11 + Math.random() * 4;

      const el = document.createElement("div");
      el.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: ${size}px;
        height: ${Math.round(size * 1.42)}px;
        border-radius: 50% 50% 50% 50% / 62% 62% 38% 38%;
        background: radial-gradient(circle at 34% 28%, #ffd2a6 0%, #a4501f 30%, #4f1f0b 72%, #2a0f04 100%);
        box-shadow: 0 3px 6px rgba(42, 15, 4, 0.32), inset 0 -1px 2px rgba(255, 210, 166, 0.25);
        transform: translate3d(${x}px, ${headerBottom - 8}px, 0);
        pointer-events: none;
        will-change: transform;
      `;
      layer.appendChild(el);
      drops.push({
        el,
        x,
        y: headerBottom - 8,
        vy: 55 + Math.random() * 40,
        size,
        wobble: Math.random() * Math.PI * 2,
      });
    };

    const triggerSweep = () => {
      if (cleaning) return;
      cleaning = true;
      sweepCleanRef.current(
        (pct) => {
          updatePuddleHeight(1, pct);
        },
        () => {
          settledCount = 0;
          cleaning = false;
          updatePuddleHeight(0, 0);
          cooldownUntil = performance.now() + 2600;
          nextSpawnAt = cooldownUntil;
        }
      );
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      if (!document.hidden) {
        if (
          !cleaning &&
          now >= cooldownUntil &&
          now >= nextSpawnAt &&
          drops.length < MAX_ACTIVE_DROPS &&
          settledCount < LANDS_TO_FILL
        ) {
          spawnDrop();
          nextSpawnAt = now + (1250 + Math.random() * 1100);
        }

        const vh = window.innerHeight;
        const puddleH = (settledCount / LANDS_TO_FILL) * MAX_PUDDLE_HEIGHT;
        const groundY = vh - puddleH;

        for (let i = drops.length - 1; i >= 0; i--) {
          const d = drops[i];
          d.vy = Math.min(540, d.vy + 460 * dt);
          d.y += d.vy * dt;
          const stretch = Math.min(1.28, 0.96 + d.vy / 950);
          const squash = 1 / Math.sqrt(stretch);
          const sway = Math.sin(now * 0.004 + d.wobble) * 1.4;

          if (d.y + d.size >= groundY) {
            d.el.remove();
            drops.splice(i, 1);
            if (!cleaning) {
              settledCount = Math.min(LANDS_TO_FILL, settledCount + 1);
              const ratio = settledCount / LANDS_TO_FILL;
              updatePuddleHeight(ratio, 0);
              spawnSplash(d.x, ratio * MAX_PUDDLE_HEIGHT);
              if (settledCount >= LANDS_TO_FILL) {
                window.setTimeout(triggerSweep, 450);
              }
            }
            continue;
          }

          d.el.style.transform = `translate3d(${(d.x + sway - d.size / 2).toFixed(1)}px, ${d.y.toFixed(1)}px, 0) scale(${squash.toFixed(2)}, ${stretch.toFixed(2)})`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    updatePuddleHeight(0, 0);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      for (const d of drops) d.el.remove();
      drops = [];
      splashLayer.textContent = "";
    };
  }, [active]);

  if (!active) return null;

  return (
    <>
      {/* Falling glossy chocolate droplets (pure GPU transform, behind header & modals) */}
      <div
        ref={layerRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[31] overflow-hidden"
      />
      <div
        ref={splashLayerRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[32] overflow-hidden"
      />
      {/* Bottom settled chocolate puddle wiped left-to-right by the Panda */}
      <div
        ref={puddleRef}
        aria-hidden="true"
        className="pointer-events-none fixed right-0 bottom-0 left-0 z-[33] overflow-hidden transition-[height,opacity] duration-300 ease-out"
        style={{ height: 0, opacity: 0 }}
      >
        <div
          ref={puddleInnerRef}
          className="h-full w-full"
          style={{
            background:
              "linear-gradient(180deg, #a4501f 0%, #68290f 24%, #4f1f0b 65%, #2a0f04 100%)",
            boxShadow:
              "inset 0 2px 3px rgba(255, 210, 166, 0.65), 0 -2px 8px rgba(42, 15, 4, 0.25)",
            borderTopLeftRadius: "55% 6px",
            borderTopRightRadius: "45% 6px",
          }}
        >
          <div
            className="h-[3px] w-full opacity-80"
            style={{
              background:
                "repeating-linear-gradient(90deg, rgba(255,210,166,0.75) 0px, rgba(255,210,166,0.18) 28px, rgba(255,210,166,0.65) 56px)",
            }}
          />
        </div>
      </div>
    </>
  );
}
