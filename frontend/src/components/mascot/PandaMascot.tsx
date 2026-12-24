import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
} from "react";
import { PANDA_DATA_URL } from "@/components/mascot/pandaImageData";
import "@/components/mascot/panda.css";

interface PandaContextValue {
  pullRopeAt: (targetEl: HTMLElement | null, onComplete: () => void) => void;
  say: (message: string, durationMs?: number) => void;
}

const PandaContext = createContext<PandaContextValue | null>(null);

export function usePanda(): PandaContextValue {
  const ctx = useContext(PandaContext);
  if (!ctx) {
    return {
      pullRopeAt: (_el, cb) => cb(),
      say: () => {},
    };
  }
  return ctx;
}

const BURST_ITEMS = ["🍫", "🍬", "🍭", "🎁", "🎉", "✨", "🍩"];
const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
const R = Math.random;

function fly(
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

function burst(x: number, y: number, n: number) {
  for (let i = 0; i < n; i++) {
    fly(
      BURST_ITEMS[i % BURST_ITEMS.length],
      x,
      y,
      x + (R() - 0.5) * window.innerWidth,
      window.innerHeight + 40,
      1100 + R() * 800,
      80 + R() * 300
    );
  }
}

interface PandaProviderProps {
  children: React.ReactNode;
  active?: boolean;
}

export function PandaProvider({ children, active = true }: PandaProviderProps) {
  const sayRef = useRef<(msg: string, ms?: number) => void>(() => {});
  const pullRef = useRef<(el: HTMLElement | null, cb: () => void) => void>(
    (_el, cb) => cb()
  );

  useEffect(() => {
    if (!active) return;

    const pm = document.createElement("div");
    pm.id = "pm";
    pm.className = "pz";
    pm.setAttribute("data-no-panda", "");

    const pb = document.createElement("div");
    pb.id = "pb";

    const rig = document.createElement("img");
    rig.className = "rig";
    rig.alt = "Panda";
    rig.draggable = false;
    rig.src = PANDA_DATA_URL;

    pm.append(pb, rig);
    document.body.appendChild(pm);

    let pos = { x: 0, y: 0 };
    let busy = false;
    let last = Date.now();
    let bubbleTimer: number | null = null;
    let mounted = true;
    let pending = false;
    let passBtn: HTMLElement | null = null;
    const timeouts: number[] = [];

    const size = () => pm.offsetWidth || 120;
    const height = () => pm.offsetHeight || size() * 1.12;
    const home = () => ({ x: 8, y: window.innerHeight - height() - 8 });
    const mid = () => ({ x: pos.x + size() / 2, y: pos.y + height() / 2 });

    const place = (p: { x: number; y: number }) => {
      pos = p;
      pm.style.translate = `${p.x}px ${p.y}px`;
    };

    const walk = async (p: { x: number; y: number }) => {
      if (!mounted) return;
      pm.classList.add("walk");
      pm.style.transition = "translate .9s linear";
      place(p);
      await wait(900);
      if (!mounted) return;
      pm.classList.remove("walk");
      pm.style.transition = "";
    };

    const say = (text: string, ms = 2500) => {
      if (!mounted) return;
      pb.textContent = text;
      if (bubbleTimer) window.clearTimeout(bubbleTimer);
      bubbleTimer = window.setTimeout(() => {
        if (mounted) pb.textContent = "";
      }, ms);
    };

    sayRef.current = say;

    const acts: Array<() => void | Promise<void>> = [
      () => {
        pm.classList.add("hip");
        say("Dance time! 💃");
        const id = window.setTimeout(() => {
          if (mounted) pm.classList.remove("hip");
        }, 4000);
        timeouts.push(id);
      },
      async () => {
        say("Watch me juggle! 🤹");
        for (let i = 0; i < 10; i++) {
          if (!mounted || busy) return;
          const m = mid();
          const d = i % 2 ? 1 : -1;
          fly("🎁", m.x - d * 35, m.y, m.x + d * 35, m.y, 750, size());
          await wait(250);
        }
      },
      () => {
        say("Gifts for you! 🎁");
        const m = mid();
        for (let i = 0; i < 8; i++) {
          const id = window.setTimeout(() => {
            if (!mounted) return;
            fly(
              i % 2 ? "🎁" : "🍫",
              m.x,
              m.y,
              R() * window.innerWidth,
              window.innerHeight + 40,
              1400,
              200 + R() * 200
            );
          }, i * 150);
          timeouts.push(id);
        }
      },
    ];

    // Place in left corner & greet!
    place(home());
    say("Hi! 👋 Welcome!", 2500);
    const greetDanceId = window.setTimeout(() => {
      if (mounted && !busy) void acts[0]();
    }, 2600);
    timeouts.push(greetDanceId);

    // Idle entertainment loop
    let actIdx = 0;
    const idleInterval = window.setInterval(() => {
      if (mounted && !busy && !document.hidden && Date.now() - last > 6000) {
        void acts[actIdx++ % acts.length]();
        last = Date.now();
      }
    }, 1000);

    // Drag, spin & drop -> Dizzy cartoon stars!
    let dragState: { x: number; y: number; a: number } | null = null;
    pm.onpointerdown = (e) => {
      if (busy) return;
      busy = true;
      pm.classList.remove("pull", "hip", "dizzy");
      dragState = { x: e.clientX - pos.x, y: e.clientY - pos.y, a: 0 };
      pm.setPointerCapture(e.pointerId);
      say("Wheee!");
    };

    pm.onpointermove = (e) => {
      if (!dragState) return;
      place({ x: e.clientX - dragState.x, y: e.clientY - dragState.y });
      dragState.a += 18;
      rig.style.rotate = `${dragState.a}deg`;
    };

    const handleDrop = async () => {
      if (!dragState) return;
      dragState = null;
      rig.style.rotate = "";
      pm.style.transition = "translate .5s cubic-bezier(.5,0,1,1)";
      place({
        x: Math.max(0, Math.min(pos.x, window.innerWidth - size())),
        y: window.innerHeight - height() - 8,
      });
      await wait(500);
      if (!mounted) return;

      pm.classList.add("dizzy");
      say("So dizzy… 😵‍💫", 2800);
      const stars = [0, 1, 2].map(() => {
        const s = document.createElement("span");
        s.className = "pf";
        s.textContent = "💫";
        document.body.appendChild(s);
        return s;
      });
      const t0 = Date.now();
      const orbitTimer = window.setInterval(() => {
        const k = (Date.now() - t0) / 200;
        stars.forEach((s, i) => {
          s.style.left = `${pos.x + size() / 2 + Math.cos(k + i * 2.1) * size() * 0.45}px`;
          s.style.top = `${pos.y + size() * 0.1 + Math.sin(k + i * 2.1) * size() * 0.15}px`;
        });
      }, 30);

      await wait(2800);
      window.clearInterval(orbitTimer);
      stars.forEach((s) => s.remove());
      if (!mounted) return;

      pm.classList.remove("dizzy");
      await walk(home());
      busy = false;
      last = Date.now();
    };

    pm.onpointerup = () => void handleDrop();
    pm.onpointercancel = () => void handleDrop();

    // Throw a gift at any clicked button; execute button click when it lands!
    const throwAt = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const b = target.closest(
        "button,a.btn,[role=button],input[type=submit],input[type=button]"
      ) as HTMLButtonElement | null;
      last = Date.now();
      if (
        !b ||
        b === passBtn ||
        b.closest("[data-no-panda]") ||
        b.closest("[data-panda-rope]") ||
        e.ctrlKey ||
        e.metaKey ||
        b.disabled
      ) {
        return;
      }
      e.preventDefault();
      e.stopImmediatePropagation();
      if (pending) return;
      pending = true;

      const r = b.getBoundingClientRect();
      const m = mid();
      const x = r.x + r.width / 2;
      const y = r.y + r.height / 2;
      rig.animate(
        [{ rotate: "-20deg" }, { rotate: "20deg" }, { rotate: "0deg" }],
        300
      );
      fly("🎁", m.x, m.y, x, y, 450);

      const id = window.setTimeout(() => {
        pending = false;
        burst(x, y, 8);
        passBtn = b;
        b.click();
        passBtn = null;
      }, 450);
      timeouts.push(id);
    };

    // Rope-pull choreography for View More buttons
    pullRef.current = (targetEl, onComplete) => {
      if (!targetEl || busy) {
        onComplete();
        return;
      }
      const runPull = async () => {
        busy = true;
        targetEl.scrollIntoView({ block: "center", behavior: "smooth" });
        await wait(500);
        if (!mounted) return;

        const r = targetEl.getBoundingClientRect();
        await walk({
          x: Math.max(8, Math.min(window.innerWidth - size() - 8, r.x + r.width / 2 - size() / 2)),
          y: Math.max(20, Math.min(window.innerHeight - height() - 8, r.bottom + 20)),
        });
        if (!mounted) return;

        say("Heave ho! 💪");
        pm.classList.add("pull");
        const rope = targetEl.querySelector(".pr");
        rope?.animate(
          [
            { transform: "scaleY(1)" },
            { transform: "scaleY(1.6)" },
            { transform: "scaleY(1)" },
          ],
          { duration: 400, iterations: 2 }
        );
        pm.animate(
          [
            { transform: "none" },
            { transform: "translateY(30px)" },
            { transform: "none" },
          ],
          { duration: 400, iterations: 2 }
        );
        await wait(800);
        if (!mounted) return;

        pm.classList.remove("pull");
        burst(r.x + r.width / 2, r.y, 14);
        onComplete();
        await walk(home());
        busy = false;
        last = Date.now();
      };
      void runPull();
    };

    const onResize = () => {
      if (!busy) place(home());
    };

    window.addEventListener("resize", onResize);
    document.addEventListener("click", throwAt, true);

    return () => {
      mounted = false;
      if (bubbleTimer) window.clearTimeout(bubbleTimer);
      window.clearInterval(idleInterval);
      timeouts.forEach((id) => window.clearTimeout(id));
      window.removeEventListener("resize", onResize);
      document.removeEventListener("click", throwAt, true);
      pm.remove();
    };
  }, [active]);

  const pullRopeAt = useCallback(
    (el: HTMLElement | null, cb: () => void) => {
      pullRef.current(el, cb);
    },
    []
  );

  const say = useCallback((msg: string, ms?: number) => {
    sayRef.current(msg, ms);
  }, []);

  return (
    <PandaContext.Provider value={{ pullRopeAt, say }}>
      {children}
    </PandaContext.Provider>
  );
}
