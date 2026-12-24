import { useEffect } from "react";

interface BtnState {
  btn: HTMLButtonElement;
  wrap: HTMLSpanElement;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  p: number;
  over: boolean;
  running: boolean;
  tapping: boolean;
  last: number;
  width: number;
  height: number;
  dpr: number;
  onTapDone?: () => void;
}

const HOVER_FILL_SEC = 0.95; // Fluid diagonal pour on desktop hover
const DRAIN_SEC = 0.65; // Smooth drain on pointer leave
const TAP_FILL_SEC = 0.52; // Snappy satisfying fill on mobile tap before action/navigation

function isEligibleButton(el: EventTarget | null): HTMLButtonElement | null {
  if (!(el instanceof Element)) return null;
  const btn = el.closest("button");
  if (!btn || btn.disabled) return null;
  if (btn.dataset.noChoco === "true") return null;
  if (btn.closest("[data-panda-root]") || btn.closest("[data-no-choco-zone]")) {
    return null;
  }
  const role = btn.getAttribute("role");
  if (role === "checkbox" || role === "switch" || role === "radio" || role === "option") {
    return null;
  }

  // Exclude image/card wrapper buttons (product photos, category tiles, budget cards)
  if (btn.querySelector("img")) return null;

  const rect = btn.getBoundingClientRect();
  if (rect.width < 46 || rect.height < 26 || rect.height > 96) {
    return null;
  }

  // Exclude bare borderless inline text links (e.g. "View All" or header underline links)
  const cs = window.getComputedStyle(btn);
  const padX = parseFloat(cs.paddingLeft || "0") + parseFloat(cs.paddingRight || "0");
  const hasVisibleBorder =
    parseFloat(cs.borderTopWidth || "0") >= 1 &&
    cs.borderTopColor !== "rgba(0, 0, 0, 0)" &&
    cs.borderTopColor !== "transparent";
  const hasVisibleBg =
    cs.backgroundColor !== "rgba(0, 0, 0, 0)" && cs.backgroundColor !== "transparent";
  if (padX < 10 && !hasVisibleBorder && !hasVisibleBg) {
    return null;
  }

  // Exclude position-fixed controls inside modals unless explicitly allowed
  return btn;
}

/**
 * Global zero-idle-overhead diagonal pouring-chocolate button animation controller.
 * - Lazily mounts a single DPR-cached `<canvas>` inside a clipped wrapper
 *   (`z-index: -1` inside `isolation: isolate`) ONLY while a button is hovered,
 *   focused, or tapped, then removes it once drained back to 0.
 * - On desktop: pours smoothly on hover/focus, drains on leave/blur, clicks remain instant.
 * - On mobile/touch: plays the diagonal pour to completion on tap, THEN fires the
 *   button's real action or navigation.
 * - Respects `prefers-reduced-motion: reduce`.
 */
export function ChocoButtonController() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const states = new WeakMap<HTMLButtonElement, BtnState>();
    const isCoarsePointer = () =>
      window.matchMedia("(hover: none), (pointer: coarse)").matches;

    const ensureState = (btn: HTMLButtonElement): BtnState | null => {
      const existing = states.get(btn);
      if (existing) return existing;

      const wrap = document.createElement("span");
      wrap.className = "choco-canvas-wrap";
      wrap.setAttribute("aria-hidden", "true");

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;

      wrap.appendChild(canvas);
      btn.classList.add("choco-btn-host");
      btn.appendChild(wrap);

      const state: BtnState = {
        btn,
        wrap,
        canvas,
        ctx,
        p: 0,
        over: false,
        running: false,
        tapping: false,
        last: 0,
        width: 0,
        height: 0,
        dpr: 1,
      };
      states.set(btn, state);
      return state;
    };

    const cleanupState = (state: BtnState) => {
      state.btn.removeAttribute("data-choco-filled");
      state.wrap.remove();
      states.delete(state.btn);
    };

    const step = (state: BtnState, ms: number) => {
      if (!state.btn.isConnected) {
        state.running = false;
        cleanupState(state);
        return;
      }

      const dt = Math.min(Math.max(0.001, (ms - state.last) / 1000), 0.05);
      state.last = ms;

      const speed = state.over
        ? state.tapping
          ? TAP_FILL_SEC
          : HOVER_FILL_SEC
        : DRAIN_SEC;
      state.p = Math.max(0, Math.min(1, state.p + (state.over ? dt : -dt) / speed));

      // Flip text/icon color cleanly to #FFF5F2 as chocolate wave crosses the button
      if (state.p >= 0.36) {
        state.btn.setAttribute("data-choco-filled", "true");
      } else if (state.p < 0.32) {
        state.btn.removeAttribute("data-choco-filled");
      }

      const w = state.btn.clientWidth;
      const h = state.btn.clientHeight;
      if (w <= 0 || h <= 0) {
        state.running = false;
        cleanupState(state);
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      // Only resize canvas backing buffer when dimensions or DPR actually change
      if (state.width !== w || state.height !== h || state.dpr !== dpr) {
        state.width = w;
        state.height = h;
        state.dpr = dpr;
        state.canvas.width = Math.round(w * dpr);
        state.canvas.height = Math.round(h * dpr);
      }

      const c = state.ctx;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h);

      if (state.p > 0.002) {
        c.save();
        c.translate(w / 2, h / 2);
        c.rotate(-0.6);

        const R = Math.hypot(w, h) / 2;
        const eased = state.p * state.p * (3 - 2 * state.p);
        const front = -R - 24 + eased * (2 * R + 48);
        const amp = 5 + 13 * Math.sin(Math.PI * state.p);
        const stepY = w > 220 ? 5 : 3;

        c.beginPath();
        c.moveTo(-R - 60, -R);
        for (let y = -R; y <= R; y += stepY) {
          c.lineTo(front + amp * Math.sin((y / R) * 3.4 - ms / 320), y);
        }
        c.lineTo(-R - 60, R);

        const g = c.createLinearGradient(front - 90, 0, front + amp, 0);
        g.addColorStop(0, "#3a180a");
        g.addColorStop(0.75, "#562613");
        g.addColorStop(1, "#8a4522");
        c.fillStyle = g;
        c.fill();

        // Glossy wet highlight along the leading chocolate wave
        c.beginPath();
        for (let y = -R * 0.7; y <= R * 0.7; y += stepY) {
          c.lineTo(front + amp * Math.sin((y / R) * 3.4 - ms / 320) - 5, y);
        }
        c.strokeStyle = "rgba(255,210,170,0.45)";
        c.lineWidth = 2.5;
        c.lineCap = "round";
        c.stroke();

        c.restore();
      }

      if (state.tapping && state.p >= 1) {
        const done = state.onTapDone;
        state.onTapDone = undefined;
        state.tapping = false;
        state.over = false;
        window.setTimeout(() => {
          done?.();
          if (state.btn.isConnected && !state.running) {
            start(state, false);
          }
        }, 45);
        state.running = false;
        return;
      }

      state.running = state.over || state.p > 0.002;
      if (state.running) {
        requestAnimationFrame((nextMs) => step(state, nextMs));
      } else {
        cleanupState(state);
      }
    };

    const start = (state: BtnState, value: boolean) => {
      state.over = value;
      if (!state.running) {
        state.running = true;
        state.last = performance.now();
        requestAnimationFrame((ms) => step(state, ms));
      }
    };

    let lastPointerType = "mouse";
    const onPointerDown = (e: PointerEvent) => {
      lastPointerType = e.pointerType || "mouse";
    };

    const onPointerOver = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const btn = isEligibleButton(e.target);
      if (!btn) return;
      const from = e.relatedTarget instanceof Element ? e.relatedTarget.closest("button") : null;
      if (from === btn) return;
      const state = ensureState(btn);
      if (state) start(state, true);
    };

    const onPointerOut = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const btn = isEligibleButton(e.target);
      if (!btn) return;
      const to = e.relatedTarget instanceof Element ? e.relatedTarget.closest("button") : null;
      if (to === btn) return;
      const state = states.get(btn);
      if (state && !state.tapping) start(state, false);
    };

    const onFocusIn = (e: FocusEvent) => {
      if (isCoarsePointer()) return;
      const btn = isEligibleButton(e.target);
      if (!btn || !btn.matches(":focus-visible")) return;
      const state = ensureState(btn);
      if (state) start(state, true);
    };

    const onFocusOut = (e: FocusEvent) => {
      const btn = isEligibleButton(e.target);
      if (!btn) return;
      const state = states.get(btn);
      if (state && !state.tapping) start(state, false);
    };

    // Mobile / touch: pour chocolate completely across the button FIRST, then execute click!
    const onClickCapture = (e: MouseEvent) => {
      const btn = isEligibleButton(e.target);
      if (!btn) return;
      if (btn.dataset.chocoBypass === "1") {
        delete btn.dataset.chocoBypass;
        return;
      }

      const touchTap = lastPointerType === "touch" || isCoarsePointer();
      if (!touchTap) return;

      // Ignore synthetic / keyboard clicks with detail === 0
      if (e.detail === 0) return;

      const state = ensureState(btn);
      if (!state) return;

      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();

      if (state.tapping) return;

      state.tapping = true;
      state.onTapDone = () => {
        if (!btn.isConnected) return;
        btn.dataset.chocoBypass = "1";
        btn.click();
        delete btn.dataset.chocoBypass;
      };
      start(state, true);
    };

    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("pointerover", onPointerOver, true);
    document.addEventListener("pointerout", onPointerOut, true);
    document.addEventListener("focusin", onFocusIn, true);
    document.addEventListener("focusout", onFocusOut, true);
    document.addEventListener("click", onClickCapture, true);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("pointerover", onPointerOver, true);
      document.removeEventListener("pointerout", onPointerOut, true);
      document.removeEventListener("focusin", onFocusIn, true);
      document.removeEventListener("focusout", onFocusOut, true);
      document.removeEventListener("click", onClickCapture, true);
      document.querySelectorAll(".choco-canvas-wrap").forEach((el) => el.remove());
      document.querySelectorAll(".choco-btn-host").forEach((el) => {
        el.removeAttribute("data-choco-filled");
        el.classList.remove("choco-btn-host");
      });
    };
  }, []);

  return null;
}
