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

interface LayerState {
  g: SVGGElement;
  blobs: BlobNode[];
  drips: DripNode[];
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
  /** Visual flavor: rich dark chocolate or marbled white + brown mix. */
  variant?: "dark" | "mixed";
  /** Optional extra classes on the overlay SVG. */
  className?: string;
}

/**
 * Glossy gooey melting-chocolate crown overlay attached to the top edge and
 * corners of a `relative` container. Supports `"dark"` and `"mixed"`
 * (white + brown chocolate swirl) flavors, thin micro-layers for buttons, and
 * 2.2x drip acceleration on parent hover.
 */
export function ChocolateMelt({
  drips = 4,
  length = 48,
  cornerRadius = 8,
  fallingDrops = true,
  barHeight = 24,
  variant = "dark",
  className = "",
}: ChocolateMeltProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const darkFilterRef = useRef<SVGFilterElement | null>(null);
  const whiteFilterRef = useRef<SVGFilterElement | null>(null);
  const darkGroupRef = useRef<SVGGElement | null>(null);
  const whiteGroupRef = useRef<SVGGElement | null>(null);
  const rawId = useId();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const darkFilterId = `choco-dark-${safeId}`;
  const whiteFilterId = `choco-white-${safeId}`;

  useEffect(() => {
    const svg = svgRef.current;
    const darkFilter = darkFilterRef.current;
    const whiteFilter = whiteFilterRef.current;
    const darkG = darkGroupRef.current;
    const whiteG = whiteGroupRef.current;
    const parent = svg?.parentElement;
    if (!svg || !darkFilter || !darkG || !parent) return;

    const isMixed = variant === "mixed" && Boolean(whiteFilter && whiteG);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isThin = barHeight <= 9;
    const padX = cornerRadius === 0 ? 8 : 0;

    let hover = false;
    let inView = true;
    let width = 0;

    const darkLayer: LayerState = { g: darkG, blobs: [], drips: [] };
    const whiteLayer: LayerState | null =
      isMixed && whiteG ? { g: whiteG, blobs: [], drips: [] } : null;

    const onEnter = () => {
      hover = true;
    };
    const onLeave = () => {
      hover = false;
    };

    parent.addEventListener("pointerenter", onEnter);
    parent.addEventListener("pointerleave", onLeave);

    const buildLayer = (
      layer: LayerState,
      w: number,
      layerBarHeight: number,
      dripCount: number,
      dripMaxLen: number,
      offsetRatio: number
    ) => {
      const g = layer.g;
      g.textContent = "";

      if (offsetRatio === 0) {
        makeEl(g, "rect", {
          x: -padX,
          y: -4,
          width: w + padX * 2,
          height: layerBarHeight,
          rx: cornerRadius,
        });
      } else {
        // Creamy white chocolate ribbon segments draped along the top edge
        const segW = Math.max(36, Math.min(92, w / Math.max(2, Math.floor(dripCount * 0.85))));
        for (let sx = -padX + 6; sx < w - 10; sx += segW * rand(1.15, 1.55)) {
          const widthSeg = Math.min(w - sx + padX, segW * rand(0.55, 0.92));
          if (widthSeg > 14) {
            makeEl(g, "rect", {
              x: sx,
              y: -3,
              width: widthSeg,
              height: Math.max(6, layerBarHeight - 2),
              rx: Math.min(cornerRadius, layerBarHeight / 2),
            });
          }
        }
      }

      layer.blobs = [];
      const blobScale = Math.min(1, layerBarHeight / 24);
      const blobMin = Math.max(3.2, 8 * blobScale);
      const blobMax = Math.max(5.2, 13 * blobScale);
      const yMin = Math.max(3, 10 * blobScale);
      const yMax = Math.max(6, 20 * blobScale);
      const stepMin = isThin ? 11 : 14;
      const stepMax = isThin ? 18 : 22;
      for (let x = 8; x < w - 4; x += rand(stepMin, stepMax)) {
        layer.blobs.push({
          c: makeEl(g, "circle", { cx: x, r: rand(blobMin, blobMax) }),
          y: rand(yMin, yMax),
          ph: rand(0, Math.PI * 2),
        });
      }

      const safeCount = Math.max(2, Math.min(dripCount, Math.floor(w / (isThin ? 26 : 36))));
      const inset = Math.min(14, w * 0.14);
      const span = Math.max(12, w - inset * 2);
      const denom = Math.max(1, safeCount - 1);
      const rScale = isThin ? 0.42 : dripMaxLen < 30 ? 0.7 : 1;

      layer.drips = Array.from({ length: safeCount }, (_, i) => {
        const baseFrac = safeCount === 1 ? 0.5 : i / denom;
        const shiftedFrac =
          offsetRatio > 0
            ? Math.min(0.95, Math.max(0.05, baseFrac + offsetRatio * (1 / Math.max(2, safeCount))))
            : baseFrac;
        const x =
          inset +
          shiftedFrac * span +
          (i > 0 && i < safeCount - 1 ? rand(-5, 5) : 0);
        return {
          x,
          r: rand(7.5 * rScale, 10 * rScale),
          len:
            dripMaxLen *
            (offsetRatio === 0 && (i === 0 || i === safeCount - 1) ? 1 : rand(0.42, 1)),
          t: Math.random(),
          speed: rand(0.07, 0.14),
          neck: makeEl(g, "path", {}),
          bulb: makeEl(g, "circle", { cx: x }),
          drop: makeEl(g, "circle", { cx: x }),
        };
      });
    };

    const layout = () => {
      const w = parent.clientWidth;
      if (w <= 0) return;
      width = w;

      const filterW = String(Math.ceil(w + 48));
      const filterH = String(Math.max(88, Math.round(barHeight + length + 86)));
      darkFilter.setAttribute("width", filterW);
      darkFilter.setAttribute("height", filterH);
      whiteFilter?.setAttribute("width", filterW);
      whiteFilter?.setAttribute("height", filterH);

      if (whiteLayer) {
        const darkCount = Math.max(2, Math.ceil(drips * 0.6));
        const whiteCount = Math.max(2, Math.ceil(drips * 0.5));
        buildLayer(darkLayer, w, barHeight, darkCount, length, 0);
        buildLayer(whiteLayer, w, Math.max(6, barHeight - 2), whiteCount, length * 0.88, 0.45);
      } else {
        buildLayer(darkLayer, w, barHeight, drips, length, 0);
      }
    };

    const drawLayer = (
      layer: LayerState,
      time: number,
      dt: number,
      layerBarHeight: number
    ) => {
      const baseTop = Math.max(3, layerBarHeight - (isThin ? 5 : 10));
      const baseEnd = Math.max(5, layerBarHeight - 2);
      const amp = isThin ? 1.4 : 3;

      for (let i = 0; i < layer.blobs.length; i++) {
        const b = layer.blobs[i];
        b.c.setAttribute("cy", String(b.y + Math.sin(time * 0.9 + b.ph) * amp));
      }

      for (let i = 0; i < layer.drips.length; i++) {
        const p = layer.drips[i];
        p.t = (p.t + dt * p.speed * (hover ? 2.2 : 1)) % 1;
        const grow = Math.min(p.t / 0.72, 1);
        const back = Math.max(0, (p.t - 0.72) / 0.28);
        const end = baseEnd + p.len * (0.25 + 0.75 * (ease(grow) - ease(back)));
        const top = p.r * 1.45;
        const mid = Math.max(isThin ? 1.9 : 3.5, p.r * (0.85 - 0.3 * grow));
        p.neck.setAttribute(
          "d",
          `M${p.x - top} ${baseTop} C${p.x - mid} ${baseEnd + 2} ${p.x - mid} ${end - (isThin ? 4 : 12)} ${p.x - mid} ${end} H${p.x + mid} C${p.x + mid} ${end - (isThin ? 4 : 12)} ${p.x + mid} ${baseEnd + 2} ${p.x + top} ${baseTop}Z`
        );
        p.bulb.setAttribute("cy", String(end));
        p.bulb.setAttribute("r", String(p.r * (0.9 + 0.25 * grow - 0.25 * back)));
        const falls = fallingDrops && back > 0 && p.len > 26;
        p.drop.setAttribute("cy", String(baseEnd + p.len + back * back * 68));
        p.drop.setAttribute("r", String(falls ? p.r * (1 - 0.35 * back) : 0));
      }
    };

    const draw = (time: number, dt: number) => {
      if (parent.clientWidth !== width) layout();
      if (width <= 0) return;

      drawLayer(darkLayer, time, dt, barHeight);
      if (whiteLayer) {
        drawLayer(whiteLayer, time + 1.35, dt, Math.max(6, barHeight - 2));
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
      darkG.textContent = "";
      if (whiteG) whiteG.textContent = "";
    };
  }, [barHeight, cornerRadius, drips, fallingDrops, length, variant]);

  const gooBlur = barHeight <= 9 ? 2.4 : 4.5;
  const softBlur = barHeight <= 9 ? 1.8 : 3.5;
  const matrixVals =
    barHeight <= 9
      ? "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
      : "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11";
  const svgHeight = Math.max(48, barHeight + length + (fallingDrops ? 82 : 24));

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      className={`pointer-events-none absolute -top-px left-0 z-[2] w-full overflow-visible ${className}`}
      style={{ height: svgHeight }}
    >
      <defs>
        <filter
          ref={darkFilterRef}
          id={darkFilterId}
          filterUnits="userSpaceOnUse"
          x="-20"
          y="-20"
          width="1200"
          height="240"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur in="SourceGraphic" stdDeviation={gooBlur} />
          <feColorMatrix values={matrixVals} result="goo" />
          <feGaussianBlur in="goo" stdDeviation={softBlur} result="soft" />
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
            dy={barHeight <= 9 ? 2 : 4}
            stdDeviation={barHeight <= 9 ? 1.8 : 3}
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

        {variant === "mixed" && (
          <filter
            ref={whiteFilterRef}
            id={whiteFilterId}
            filterUnits="userSpaceOnUse"
            x="-20"
            y="-20"
            width="1200"
            height="240"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceGraphic" stdDeviation={gooBlur} />
            <feColorMatrix values={matrixVals} result="goo" />
            <feGaussianBlur in="goo" stdDeviation={softBlur} result="soft" />
            <feSpecularLighting
              in="soft"
              surfaceScale="5.5"
              specularConstant=".95"
              specularExponent="24"
              lightingColor="#ffffff"
              result="light"
            >
              <feDistantLight azimuth="235" elevation="52" />
            </feSpecularLighting>
            <feComposite in="light" in2="goo" operator="in" result="gloss" />
            <feOffset in="soft" dx="-2" dy="-4" result="up" />
            <feComposite in="goo" in2="up" operator="out" result="rim" />
            <feFlood floodColor="#d9b99c" />
            <feComposite in2="rim" operator="in" result="creamRim" />
            <feDropShadow
              in="goo"
              dx="0"
              dy={barHeight <= 9 ? 1.8 : 3.5}
              stdDeviation={barHeight <= 9 ? 1.6 : 2.6}
              floodColor="#3b1d12"
              floodOpacity=".3"
              result="base"
            />
            <feMerge>
              <feMergeNode in="base" />
              <feMergeNode in="creamRim" />
              <feMergeNode in="gloss" />
            </feMerge>
          </filter>
        )}
      </defs>

      <g ref={darkGroupRef} filter={`url(#${darkFilterId})`} fill="#4f1f0b" />
      {variant === "mixed" && (
        <g ref={whiteGroupRef} filter={`url(#${whiteFilterId})`} fill="#f7e6d4" />
      )}
    </svg>
  );
}
