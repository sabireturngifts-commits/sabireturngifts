import { useEffect, useRef } from "react";
import { PANDA_DATA_URL } from "@/components/mascot/pandaImageData";
import "@/components/mascot/panda.css";

interface GiftPreloaderProps {
  onFinish: () => void;
  durationMs?: number;
  isDataReady?: boolean;
}

const BURST_ITEMS = ["🍫", "🍬", "🍭", "🎁", "🎉", "✨", "🍩"];

function flyEmoji(
  ch: string,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  ms: number,
  arc = 120
) {
  const f = document.createElement("span");
  f.className = "pf";
  f.textContent = ch;
  document.body.appendChild(f);
  f.animate(
    [
      { left: `${x0}px`, top: `${y0}px` },
      {
        left: `${(x0 + x1) / 2}px`,
        top: `${Math.min(y0, y1) - arc}px`,
        rotate: "200deg",
      },
      { left: `${x1}px`, top: `${y1}px`, rotate: "400deg" },
    ],
    { duration: ms, fill: "forwards" }
  );
  window.setTimeout(() => f.remove(), ms + 40);
}

function burstEmojis(x: number, y: number, n: number) {
  for (let i = 0; i < n; i++) {
    flyEmoji(
      BURST_ITEMS[i % BURST_ITEMS.length],
      x,
      y,
      x + (Math.random() - 0.5) * window.innerWidth,
      window.innerHeight + 40,
      1100 + Math.random() * 800,
      80 + Math.random() * 300
    );
  }
}

export function GiftPreloader({ onFinish }: GiftPreloaderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const pandaARef = useRef<HTMLDivElement>(null);
  const pandaBRef = useRef<HTMLDivElement>(null);
  const giftRef = useRef<HTMLDivElement>(null);
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  useEffect(() => {
    // Respect prefers-reduced-motion just like the demo
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      onFinishRef.current();
      return;
    }

    const l = rootRef.current;
    const a = pandaARef.current;
    const b = pandaBRef.current;
    const g = giftRef.current;
    if (!l || !a || !b || !g) return;

    let done = false;
    let cancelled = false;
    const timers: number[] = [];

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(resolve, ms);
        timers.push(id);
      });

    const end = () => {
      if (done || cancelled) return;
      done = true;
      l.style.opacity = "0";
      const t = window.setTimeout(() => {
        if (!cancelled) onFinishRef.current();
      }, 600);
      timers.push(t);
    };

    l.onclick = end;

    const run = async () => {
      // 1. Gift drops from above with bounce
      g.animate(
        [
          { transform: "translateY(-100vh)" },
          { transform: "translateY(0)", offset: 0.75 },
          { transform: "translateY(-30px)", offset: 0.88 },
          { transform: "translateY(0)" },
        ],
        { duration: 1100, easing: "ease-in" }
      );
      await wait(1200);
      if (done || cancelled) return;

      // 2. Both pandas walk inward toward the gift
      a.classList.add("walk");
      b.classList.add("walk");
      a.style.left = "29%";
      b.style.left = "71%";
      await wait(1250);
      if (done || cancelled) return;

      // 3. Both pandas pull left & right while gift stretches
      a.classList.remove("walk");
      b.classList.remove("walk");
      a.classList.add("pull");
      b.classList.add("pull");

      [
        [a, -1],
        [b, 1],
      ].forEach(([p, d]) => {
        const el = p as HTMLDivElement;
        const dir = d as number;
        el.animate(
          [
            { rotate: "0deg", transform: "none" },
            { rotate: `${dir * 9}deg`, transform: `translateX(${dir * 20}px)` },
          ],
          { duration: 300, iterations: 5, direction: "alternate" }
        );
      });
      g.animate([{ scale: "1" }, { scale: "1.45 .8" }], {
        duration: 300,
        iterations: 5,
        direction: "alternate",
        fill: "forwards",
      });
      await wait(1500);
      if (done || cancelled) return;

      // 4. Split gift halves fly apart & burst chocolates/gifts/confetti!
      const r = g.getBoundingClientRect();
      (
        [
          [".hL", -1],
          [".hR", 1],
        ] as const
      ).forEach(([q, s]) => {
        const half = g.querySelector(q);
        half?.animate(
          [
            { transform: "none", opacity: 1 },
            {
              transform: `translate(${s * 60}px, 20px) rotate(${s * 45}deg)`,
              opacity: 0,
            },
          ],
          { duration: 600, fill: "forwards", easing: "ease-out" }
        );
      });
      burstEmojis(r.x + r.width / 2, r.y + r.height / 2, 36);

      // 5. Both pandas do hip dance!
      [a, b].forEach((p) => {
        p.classList.remove("pull");
        p.classList.add("hip");
      });
      await wait(2400);
      end();
    };

    void run();

    return () => {
      cancelled = true;
      l.onclick = null;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  return (
    <div
      id="pl"
      ref={rootRef}
      className="pz"
      role="status"
      aria-live="polite"
      aria-label="Opening Sabi Return Gifts"
    >
      <div ref={pandaARef} className="p a" style={{ left: "14%" }}>
        <img className="rig" alt="Panda" draggable={false} src={PANDA_DATA_URL} />
      </div>
      <div ref={pandaBRef} className="p b" style={{ left: "86%" }}>
        <img className="rig" alt="Panda" draggable={false} src={PANDA_DATA_URL} />
      </div>
      <div ref={giftRef} className="g">
        <svg viewBox="0 0 100 100" overflow="visible" aria-hidden="true">
          <g className="hL">
            <rect x="10" y="45" width="40" height="55" rx="3" fill="#e8537e" />
            <rect x="6" y="30" width="44" height="20" rx="4" fill="#f06b91" />
            <rect x="42" y="30" width="8" height="70" fill="#ffd45c" />
            <ellipse
              cx="37"
              cy="21"
              rx="13"
              ry="8"
              fill="none"
              stroke="#ffd45c"
              strokeWidth="6"
              transform="rotate(-20 37 21)"
            />
          </g>
          <g className="hR">
            <rect x="50" y="45" width="40" height="55" rx="3" fill="#e8537e" />
            <rect x="50" y="30" width="44" height="20" rx="4" fill="#f06b91" />
            <rect x="50" y="30" width="8" height="70" fill="#ffd45c" />
            <ellipse
              cx="63"
              cy="21"
              rx="13"
              ry="8"
              fill="none"
              stroke="#ffd45c"
              strokeWidth="6"
              transform="rotate(20 63 21)"
            />
          </g>
        </svg>
      </div>
    </div>
  );
}
