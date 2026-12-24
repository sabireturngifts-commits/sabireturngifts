import { useEffect, useId, useRef } from "react";

const SVG_NS = "http://www.w3.org/2000/svg";

function makeEl<K extends keyof SVGElementTagNameMap>(
  parent: SVGElement,
  tag: K,
  attrs: Record<string, string | number>
): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  for (const key in attrs) {
    el.setAttribute(key, String(attrs[key]));
  }
  return parent.appendChild(el);
}

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const ease = (v: number) => v * v * (3 - 2 * v);

interface BlobNode {
  c: SVGCircleElement;
  y: number;
  ph: number;
}

interface DripNode {
  x: number;
  r: number;
  len: number;
  t: number;
  speed: number;
  neck: SVGPathElement;
  bulb: SVGCircleElement;
  drop: SVGCircleElement;
}

export interface ChocolateMeltProps {
  /** Maximum number of vertical drips across the top edge. Defaults to 4. */
  drips?: number;
  /** Maximum drip length in pixels. Defaults to 48. */
  length?: number;
  /** Top bar corner radius to match the host card/banner. Defaults to 8. */
  cornerRadius?: number;
  /** Whether droplets detach and fall below long drips. Defaults to true. */
  fallingDrops?: boolean;
  /** Height of the top chocolate rim bar in pixels. Defaults to 24. */
  barHeight?: number;
  /** Optional extra classes on the overlay SVG. */
  className?: string;
}

/**
 * Glossy gooey melting-chocolate crown overlay attached to the top edge and
 * corners of a `relative` container. Hovering the parent element accelerates
 * the drip speed to 2.2x.
 */
export function ChocolateMelt({
  drips = 4,
  length = 48,
  cornerRadius = 8,
  fallingDrops = true,
  barHeight = 24,
  className = "",
}: ChocolateMeltProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const filterRef = useRef<SVGFilterElement | null>(null);
  const groupRef = useRef<SVGGElement | null>(null);
  const rawId = useId();
  const filterId = `choco-goo-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  useEffect(() => {
    const svg = svgRef.current;
    const filterEl = filterRef.current;
    const g = groupRef.current;
    const parent = svg?.parentElement;
    if (!svg || !filterEl || !g || !parent) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let hover = false;
    let inView = true;
    let width = 0;
    let blobs: BlobNode[] = [];
    let dripNodes: DripNode[] = [];

    const onEnter = () => {
      hover = true;
    };
    const onLeave = () => {
      hover = false;
    };

    parent.addEventListener("pointerenter", onEnter);
    parent.addEventListener("pointerleave", onLeave);

    const layout = () => {
      const w = parent.clientWidth;
      if (w <= 0) return;
      width = w;

      const filterHeight = Math.max(120, Math.round(barHeight + length + 96));
      filterEl.setAttribute("width", String(Math.ceil(w + 48)));
      filterEl.setAttribute("height", String(filterHeight));

      g.textContent = "";
      makeEl(g, "rect", {
        x: 0,
        y: -4,
        width: w,
        height: barHeight,
        rx: cornerRadius,
      });

      blobs = [];
      const blobScale = Math.min(1, barHeight / 24);
      const blobMin = Math.max(5, 8 * blobScale);
      const blobMax = Math.max(8, 13 * blobScale);
      const yMin = Math.max(5, 10 * blobScale);
      const yMax = Math.max(10, 20 * blobScale);
      for (let x = 10; x < w - 6; x += rand(14, 22)) {
        blobs.push({
          c: makeEl(g, "circle", { cx: x, r: rand(blobMin, blobMax) }),
          y: rand(yMin, yMax),
          ph: rand(0, Math.PI * 2),
        });
      }

      const count = Math.max(3, Math.min(drips, Math.floor(w / 36)));
      const denom = Math.max(1, count - 1);
      const rScale = length < 30 ? 0.72 : 1;
      dripNodes = Array.from({ length: count }, (_, i) => {
        const x =
          14 +
          (i * (w - 28)) / denom +
          (i > 0 && i < count - 1 ? rand(-7, 7) : 0);
        return {
          x,
          r: rand(8 * rScale, 10.5 * rScale),
          len: length * (i === 0 || i === count - 1 ? 1 : rand(0.4, 1)),
          t: Math.random(),
          speed: rand(0.07, 0.14),
          neck: makeEl(g, "path", {}),
          bulb: makeEl(g, "circle", { cx: x }),
          drop: makeEl(g, "circle", { cx: x }),
        };
      });
    };

    const draw = (time: number, dt: number) => {
      if (parent.clientWidth !== width) layout();
      if (width <= 0) return;

      const baseTop = Math.max(10, barHeight - 10);
      const baseEnd = Math.max(14, barHeight - 2);

      for (let i = 0; i < blobs.length; i++) {
        const b = blobs[i];
        b.c.setAttribute("cy", String(b.y + Math.sin(time * 0.9 + b.ph) * 3));
      }

      for (let i = 0; i < dripNodes.length; i++) {
        const p = dripNodes[i];
        p.t = (p.t + dt * p.speed * (hover ? 2.2 : 1)) % 1;
        const grow = Math.min(p.t / 0.72, 1);
        const back = Math.max(0, (p.t - 0.72) / 0.28);
        const end = baseEnd + p.len * (0.25 + 0.75 * (ease(grow) - ease(back)));
        const top = p.r * 1.5;
        const mid = Math.max(3.5, p.r * (0.85 - 0.3 * grow));
        p.neck.setAttribute(
          "d",
          `M${p.x - top} ${baseTop} C${p.x - mid} ${baseEnd + 2} ${p.x - mid} ${end - 12} ${p.x - mid} ${end} H${p.x + mid} C${p.x + mid} ${end - 12} ${p.x + mid} ${baseEnd + 2} ${p.x + top} ${baseTop}Z`
        );
        p.bulb.setAttribute("cy", String(end));
        p.bulb.setAttribute("r", String(p.r * (0.9 + 0.25 * grow - 0.25 * back)));
        const falls = fallingDrops && back > 0 && p.len > 30;
        p.drop.setAttribute("cy", String(baseEnd + p.len + back * back * 70));
        p.drop.setAttribute("r", String(falls ? p.r * (1 - 0.35 * back) : 0));
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      if (parent.clientWidth !== width) {
        layout();
        if (still) draw(0, 0);
      }
    });
    resizeObserver.observe(parent);

    const intersectionObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              inView = entries.some((e) => e.isIntersecting);
            },
            { rootMargin: "120px" }
          )
        : null;
    intersectionObserver?.observe(parent);

    layout();

    let rafId = 0;
    let last = 0;

    if (still) {
      draw(0, 0);
    } else {
      const frame = (ms: number) => {
        if (inView && (!last || ms - last > 30)) {
          const dt = last ? Math.min((ms - last) / 1000, 0.1) : 0;
          last = ms;
          draw(ms / 1000, dt);
        } else if (!inView) {
          last = ms;
        }
        rafId = requestAnimationFrame(frame);
      };
      rafId = requestAnimationFrame(frame);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      parent.removeEventListener("pointerenter", onEnter);
      parent.removeEventListener("pointerleave", onLeave);
      resizeObserver.disconnect();
      intersectionObserver?.disconnect();
      g.textContent = "";
    };
  }, [barHeight, cornerRadius, drips, fallingDrops, length]);

  const svgHeight = Math.max(96, barHeight + length + 88);

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      className={`pointer-events-none absolute -top-px left-0 z-[2] w-full overflow-visible ${className}`}
      style={{ height: svgHeight }}
    >
      <defs>
        <filter
          ref={filterRef}
          id={filterId}
          filterUnits="userSpaceOnUse"
          x="-20"
          y="-20"
          width="1200"
          height="240"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur in="SourceGraphic" stdDeviation="4.5" />
          <feColorMatrix
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11"
            result="goo"
          />
          <feGaussianBlur in="goo" stdDeviation="3.5" result="soft" />
          <feSpecularLighting
            in="soft"
            surfaceScale="6"
            specularConstant=".9"
            specularExponent="28"
            lightingColor="#ffd2a6"
            result="light"
          >
            <feDistantLight azimuth="235" elevation="48" />
          </feSpecularLighting>
          <feComposite in="light" in2="goo" operator="in" result="gloss" />
          <feOffset in="soft" dx="-2" dy="-5" result="up" />
          <feComposite in="goo" in2="up" operator="out" result="rim" />
          <feFlood floodColor="#a4501f" />
          <feComposite in2="rim" operator="in" result="amber" />
          <feDropShadow
            in="goo"
            dx="0"
            dy="4"
            stdDeviation="3"
            floodColor="#2a0f04"
            floodOpacity=".35"
            result="base"
          />
          <feMerge>
            <feMergeNode in="base" />
            <feMergeNode in="amber" />
            <feMergeNode in="gloss" />
          </feMerge>
        </filter>
      </defs>
      <g ref={groupRef} filter={`url(#${filterId})`} fill="#4f1f0b" />
    </svg>
  );
}
