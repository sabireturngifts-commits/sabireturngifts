import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, X } from "lucide-react";
import {
  ChocolateBarSVG,
  DizzyStarSVG,
  MiniGiftSVG,
} from "@/components/mascot/MascotArtwork";
import { RiggedPanda, type PandaPose } from "@/components/mascot/RiggedPanda";
import { cn } from "@/lib/utils";

type IdleAct =
  | "idle"
  | "dance"
  | "juggle"
  | "wave"
  | "dizzy"
  | "dragging"
  | "scroll-walk"
  | "walk-to-rope"
  | "pull-rope"
  | "walk-home";

interface FlyingGift {
  id: number;
  kind: "gift" | "choco";
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
}

interface DustPuff {
  id: number;
  x: number;
  y: number;
}

interface PandaContextValue {
  throwGiftAt: (targetEl: HTMLElement | null) => void;
  pullRopeAt: (targetEl: HTMLElement | null, onComplete: () => void) => void;
  say: (message: string, durationMs?: number) => void;
}

const PandaContext = createContext<PandaContextValue | null>(null);

export function usePanda(): PandaContextValue {
  const ctx = useContext(PandaContext);
  if (!ctx) {
    return {
      throwGiftAt: () => {},
      pullRopeAt: (_el, cb) => cb(),
      say: () => {},
    };
  }
  return ctx;
}

interface PandaProviderProps {
  children: React.ReactNode;
  active?: boolean;
}

const FUN_LINES = [
  "Hi! Want a chocolate? 🍫",
  "Hello! Great pick! 🎁",
  "Spin me to see stars! 🌀",
  "Check out our combos!",
  "Wheee~ gift juggle!",
];

const WALK_GREETINGS = [
  "Hi! 👋",
  "Hello! Welcome! 😊",
  "Hi there! Explore gifts!",
  "Hello! Need a gift? 🎁",
  "Hi! Tap me to juggle! ✨",
];

export function PandaProvider({ children, active = true }: PandaProviderProps) {
  const [minimized, setMinimized] = useState(false);
  const [act, setAct] = useState<IdleAct>("wave");
  const [bubble, setBubble] = useState<string | null>(null);
  const [juggleAngle, setJuggleAngle] = useState(0);
  const [flights, setFlights] = useState<FlyingGift[]>([]);
  const [puffs, setPuffs] = useState<DustPuff[]>([]);
  const [facingRight, setFacingRight] = useState(true);

  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [dragSpin, setDragSpin] = useState(0);
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    totalDist: number;
    spinAccum: number;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    totalDist: 0,
    spinAccum: 0,
  });

  // Walk-to-rope & tug coordinates relative to corner home
  const [walkDest, setWalkDest] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [bubbleAlignRight, setBubbleAlignRight] = useState(false);
  const isBusyRef = useRef(false);
  const isDizzyRef = useRef(false);
  const isScrollingRef = useRef(false);
  const scrollRootRef = useRef<HTMLDivElement>(null);
  const pandaRef = useRef<HTMLDivElement>(null);
  const bubbleTimerRef = useRef<number | null>(null);
  const idRef = useRef(1);

  const say = useCallback((message: string, durationMs = 2800) => {
    setBubble(message);
    if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
    bubbleTimerRef.current = window.setTimeout(() => setBubble(null), durationMs);
  }, []);

  const spawnPuff = useCallback((x: number, y: number) => {
    const id = idRef.current++;
    setPuffs((prev) => [...prev.slice(-8), { id, x, y }]);
    window.setTimeout(() => {
      setPuffs((prev) => prev.filter((p) => p.id !== id));
    }, 520);
  }, []);

  // Greet visitor once storefront enters after preloader
  useEffect(() => {
    if (!active || minimized) return;
    const t = window.setTimeout(() => {
      say("Hi! Welcome to Sabi! 🎉", 4000);
      setAct("dance");
    }, 280);
    return () => window.clearTimeout(t);
  }, [active, minimized, say]);

  // Auto-cycle playful idle acts
  useEffect(() => {
    if (!active || minimized) return;
    const acts: IdleAct[] = ["dance", "juggle", "idle", "wave", "juggle", "dance"];
    let idx = 0;
    const interval = window.setInterval(() => {
      if (
        dragRef.current.active ||
        isDizzyRef.current ||
        isBusyRef.current ||
        isScrollingRef.current
      ) {
        return;
      }
      idx = (idx + 1) % acts.length;
      setAct(acts[idx]);
    }, 6200);
    return () => window.clearInterval(interval);
  }, [active, minimized]);

  // Smooth scroll-driven left-to-right walk with friendly "Hi / Hello" greetings!
  useEffect(() => {
    if (!active || minimized) return;
    let rafId = 0;
    let stopTimer = 0;
    let lastScrollY = window.scrollY;
    let currentX = 0;
    let targetX = 0;
    let greetIdx = 0;
    let lastGreetAt = 0;
    let lastPuffAt = 0;
    let running = false;

    const getMaxTravel = () => {
      const vw = window.innerWidth;
      const mascotW = vw < 640 ? 64 : vw < 1024 ? 80 : 96;
      const edgePad = vw < 640 ? 12 : 20;
      const chatReserve = vw < 640 ? 124 : 152;
      return Math.max(0, vw - edgePad * 2 - mascotW - chatReserve);
    };

    const syncTarget = () => {
      const docH = document.documentElement.scrollHeight;
      const vh = window.innerHeight;
      const scrollable = Math.max(1, docH - vh);
      const progress = Math.min(1, Math.max(0, window.scrollY / scrollable));
      targetX = progress * getMaxTravel();
      setBubbleAlignRight(progress > 0.58);
    };

    const step = () => {
      if (!scrollRootRef.current) {
        running = false;
        return;
      }
      const diff = targetX - currentX;
      currentX += diff * 0.16;
      if (Math.abs(diff) < 0.4) {
        currentX = targetX;
      }
      scrollRootRef.current.style.transform = `translate3d(${currentX.toFixed(1)}px, 0, 0)`;

      if (Math.abs(targetX - currentX) >= 0.4) {
        rafId = requestAnimationFrame(step);
      } else {
        running = false;
      }
    };

    const kick = () => {
      if (!running) {
        running = true;
        rafId = requestAnimationFrame(step);
      }
    };

    const onScroll = () => {
      const nextY = window.scrollY;
      const dy = nextY - lastScrollY;
      if (Math.abs(dy) < 1) return;
      lastScrollY = nextY;

      syncTarget();
      kick();

      if (dragRef.current.active || isDizzyRef.current || isBusyRef.current) return;

      isScrollingRef.current = true;
      setFacingRight(dy >= 0);
      setAct("scroll-walk");

      const now = performance.now();
      if (now - lastGreetAt > 2600) {
        lastGreetAt = now;
        say(WALK_GREETINGS[greetIdx % WALK_GREETINGS.length], 2100);
        greetIdx += 1;
      }
      if (now - lastPuffAt > 420) {
        lastPuffAt = now;
        const rect = scrollRootRef.current?.getBoundingClientRect();
        if (rect) {
          spawnPuff(rect.left + rect.width * 0.5, rect.bottom - 8);
        }
      }

      if (stopTimer) window.clearTimeout(stopTimer);
      stopTimer = window.setTimeout(() => {
        isScrollingRef.current = false;
        if (!dragRef.current.active && !isDizzyRef.current && !isBusyRef.current) {
          setAct("wave");
        }
      }, 320);
    };

    const onResize = () => {
      syncTarget();
      kick();
    };

    syncTarget();
    currentX = targetX;
    if (scrollRootRef.current) {
      scrollRootRef.current.style.transform = `translate3d(${currentX.toFixed(1)}px, 0, 0)`;
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (stopTimer) window.clearTimeout(stopTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [active, minimized, say, spawnPuff]);

  // Smooth circular rotation angle while juggling gifts like a joker
  useEffect(() => {
    if (act !== "juggle") return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setJuggleAngle((prev) => (prev + dt * 200) % 360);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [act]);

  const spawnFlight = useCallback(
    (toX: number, toY: number) => {
      const rect = pandaRef.current?.getBoundingClientRect();
      const fromX = rect ? rect.left + rect.width * 0.5 : 56;
      const fromY = rect ? rect.top + rect.height * 0.4 : window.innerHeight - 72;
      const id = idRef.current++;
      const kind: "gift" | "choco" = id % 2 === 0 ? "choco" : "gift";

      setFlights((prev) => [...prev.slice(-4), { id, kind, fromX, fromY, toX, toY }]);
      window.setTimeout(() => {
        setFlights((prev) => prev.filter((f) => f.id !== id));
        spawnPuff(toX, toY);
      }, 330);
    },
    [spawnPuff]
  );

  const throwGiftAt = useCallback(
    (targetEl: HTMLElement | null) => {
      if (!active || minimized || isBusyRef.current || !targetEl) return;
      const rect = targetEl.getBoundingClientRect();
      spawnFlight(rect.left + rect.width / 2, rect.top + rect.height / 2);
    },
    [active, minimized, spawnFlight]
  );

  // Global non-blocking click reaction: panda throws a tiny gift to clicked buttons
  useEffect(() => {
    if (!active || minimized) return;
    const onGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest("[data-panda-root]") || target.closest("[data-panda-rope]")) {
        return;
      }
      const btn = target.closest("button, a[href]") as HTMLElement | null;
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      spawnFlight(rect.left + rect.width / 2, rect.top + rect.height / 2);
    };
    window.addEventListener("click", onGlobalClick, true);
    return () => window.removeEventListener("click", onGlobalClick, true);
  }, [active, minimized, spawnFlight]);

  // Multi-step bouncy waddle-walk + footprint dust puffs + comedic double rope-yank!
  const pullRopeAt = useCallback(
    (targetEl: HTMLElement | null, onComplete: () => void) => {
      if (!active || minimized || !targetEl || isBusyRef.current) {
        onComplete();
        return;
      }

      const pandaRect = pandaRef.current?.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();
      if (!pandaRect) {
        onComplete();
        return;
      }

      const homeX = pandaRect.left + pandaRect.width / 2;
      const homeY = pandaRect.top + pandaRect.height / 2;
      const destScreenX = Math.max(
        60,
        Math.min(window.innerWidth - 65, targetRect.left + targetRect.width / 2)
      );
      const destScreenY = Math.max(
        90,
        Math.min(window.innerHeight - 55, targetRect.bottom + 30)
      );
      const dx = destScreenX - homeX;
      const dy = destScreenY - homeY;

      isBusyRef.current = true;
      setFacingRight(dx >= 0);
      setWalkDest({ x: dx, y: dy });
      setAct("walk-to-rope");
      say("Coming to pull! 🐾", 1200);

      // Leave cute footstep dust puffs along the walk path!
      [0.2, 0.4, 0.6, 0.8].forEach((t, i) => {
        window.setTimeout(() => {
          spawnPuff(homeX + dx * t, homeY + dy * t + 26);
        }, 120 + i * 115);
      });

      // Arrive & double-tug the braided rope!
      window.setTimeout(() => {
        setAct("pull-rope");
        say("Heave... ho! 🪢", 900);
        spawnPuff(destScreenX, targetRect.bottom);
      }, 560);

      // Fire actual navigation right as the second yank bursts!
      window.setTimeout(() => {
        spawnPuff(destScreenX - 18, targetRect.bottom - 4);
        spawnPuff(destScreenX + 18, targetRect.bottom - 4);
        onComplete();
        setFacingRight(false);
        setAct("walk-home");
      }, 1020);

      // Arrive back at home corner & dance!
      window.setTimeout(() => {
        setFacingRight(true);
        setWalkDest({ x: 0, y: 0 });
        isBusyRef.current = false;
        setAct("dance");
      }, 1520);
    },
    [active, minimized, say, spawnPuff]
  );

  // Pointer drag / spin / drop -> Dizzy cartoon stars!
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isBusyRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      totalDist: 0,
      spinAccum: 0,
    };
    setAct("dragging");
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    dragRef.current.totalDist += Math.hypot(dx, dy);
    dragRef.current.spinAccum += dx * 2.2 - dy * 0.4;

    setDragOffset({
      x: e.clientX - dragRef.current.startX,
      y: e.clientY - dragRef.current.startY,
    });
    setDragSpin(dragRef.current.spinAccum);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
    const moved = dragRef.current.totalDist;
    dragRef.current.active = false;
    setDragOffset({ x: 0, y: 0 });
    setDragSpin(0);

    if (moved > 35) {
      isDizzyRef.current = true;
      setAct("dizzy");
      say("Whoa! I'm dizzy! ⭐", 3600);
      const rect = pandaRef.current?.getBoundingClientRect();
      if (rect) spawnPuff(rect.left + rect.width / 2, rect.bottom - 6);
      window.setTimeout(() => {
        isDizzyRef.current = false;
        setAct("dance");
      }, 3600);
    } else {
      setAct("juggle");
      say(FUN_LINES[Math.floor(Math.random() * FUN_LINES.length)], 2600);
    }
  };

  const juggleItems = [
    { kind: "gift" as const, offset: 0 },
    { kind: "choco" as const, offset: 120 },
    { kind: "gift" as const, offset: 240 },
  ];

  // Keyframes for each lively act (including real bouncy waddle-walk!)
  const bodyAnimate =
    act === "dragging"
      ? { x: dragOffset.x, y: dragOffset.y, rotate: dragSpin, scale: 1.08, scaleY: 1 }
      : act === "walk-to-rope"
        ? {
            x: walkDest.x,
            y: [0, walkDest.y * 0.25 - 18, walkDest.y * 0.5, walkDest.y * 0.75 - 18, walkDest.y],
            rotate: [-12, 12, -12, 12, 0],
            scaleY: [0.94, 1.08, 0.94, 1.08, 1],
            scale: 1,
          }
        : act === "pull-rope"
          ? {
              x: walkDest.x,
              y: [walkDest.y, walkDest.y + 18, walkDest.y + 2, walkDest.y + 22, walkDest.y],
              rotate: [0, -14, 6, -18, 0],
              scaleY: [1, 0.88, 1.04, 0.86, 1],
              scale: 1,
            }
          : act === "walk-home"
            ? {
                x: 0,
                y: [walkDest.y, walkDest.y * 0.5 - 18, 0],
                rotate: [12, -12, 0],
                scaleY: [0.94, 1.08, 1],
                scale: 1,
              }
            : act === "dizzy"
              ? {
                  x: [0, -8, 8, -6, 6, 0],
                  y: [0, -12, 0, -5, 0],
                  rotate: [0, -14, 14, -10, 10, 0],
                  scaleY: 1,
                  scale: 1,
                }
              : act === "dance"
                ? {
                    x: [0, -7, 7, -7, 7, 0],
                    y: [0, -9, 0, -9, 0],
                    rotate: [0, -10, 10, -10, 10, 0],
                    scaleY: [1, 1.05, 0.95, 1.05, 1],
                    scale: 1,
                  }
                : act === "wave"
                  ? {
                      x: 0,
                      y: [0, -6, 0],
                      rotate: [0, -8, 8, -5, 0],
                      scaleY: 1,
                      scale: 1,
                    }
                  : act === "juggle"
                    ? {
                        x: 0,
                        y: [0, -5, 0],
                        rotate: [0, -4, 4, 0],
                        scaleY: 1,
                        scale: 1,
                      }
                    : { x: 0, y: 0, rotate: 0, scaleY: 1, scale: 1 };

  const bodyTransition =
    act === "dragging"
      ? { duration: 0.04 }
      : act === "walk-to-rope"
        ? { duration: 0.56, ease: "easeInOut" as const }
        : act === "pull-rope"
          ? { duration: 0.46, ease: "easeInOut" as const }
          : act === "walk-home"
            ? { duration: 0.5, ease: "easeInOut" as const }
            : act === "dizzy"
              ? { duration: 0.9, repeat: Infinity, ease: "easeInOut" as const }
              : act === "dance"
                ? { duration: 1.75, repeat: Infinity, ease: "easeInOut" as const }
                : act === "wave"
                  ? { duration: 1.5, repeat: Infinity, ease: "easeInOut" as const }
                  : { type: "spring" as const, stiffness: 260, damping: 20 };

  return (
    <PandaContext.Provider value={{ throwGiftAt, pullRopeAt, say }}>
      {children}

      {/* Flying Gift/Chocolate Projectiles & Paw Dust Puffs */}
      <div className="pointer-events-none fixed inset-0 z-[70] overflow-hidden">
        {flights.map((f) => (
          <motion.div
            key={f.id}
            initial={{ x: f.fromX - 18, y: f.fromY - 18, scale: 0.45, rotate: -20, opacity: 1 }}
            animate={{
              x: f.toX - 18,
              y: [f.fromY - 18, Math.min(f.fromY, f.toY) - 70, f.toY - 18],
              scale: [0.5, 1.05, 0.72],
              rotate: [0, 190, 340],
              opacity: [1, 1, 0.85],
            }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="absolute top-0 left-0"
          >
            {f.kind === "choco" ? (
              <ChocolateBarSVG className="w-10 drop-shadow-md" />
            ) : (
              <MiniGiftSVG className="w-9 drop-shadow-md" />
            )}
          </motion.div>
        ))}

        {puffs.map((p) => (
          <motion.div
            key={`puff-${p.id}`}
            initial={{ x: p.x, y: p.y, scale: 0.4, opacity: 0.95 }}
            animate={{ scale: 1.65, opacity: 0 }}
            transition={{ duration: 0.48, ease: "easeOut" }}
            className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2"
          >
            <div className="relative size-8">
              <span className="absolute top-0 left-1/2 size-1.5 rounded-full bg-[#F4B936]" />
              <span className="absolute right-0 bottom-1 size-1.5 rounded-full bg-[#E14D5C]" />
              <span className="absolute bottom-1 left-0 size-2 rounded-full bg-[#DEC9C2]" />
              <span className="absolute top-1/2 right-1 size-1 rounded-full bg-[#D9A69C]" />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Scroll-walking Sabi Return Gifts Plushie Mascot */}
      {active && (
        <div
          ref={scrollRootRef}
          data-panda-root="true"
          className="fixed bottom-3 left-3 z-40 will-change-transform sm:bottom-5 sm:left-5"
        >
          {minimized ? (
            <button
              type="button"
              onClick={() => {
                setMinimized(false);
                say("Hi! I'm back! 🎉", 2400);
              }}
              aria-label="Show Sabi Mascot"
              className="flex cursor-pointer items-center gap-1.5 rounded-full border border-[#DEC9C2] bg-[#FFFFFF] px-3 py-1.5 text-[11px] font-semibold text-[#593C3B] shadow-md transition-transform hover:scale-105"
            >
              <RiggedPanda pose="wave" className="size-6 shrink-0" />
              <span>Sabi</span>
              <ArrowRight className="size-3" />
            </button>
          ) : (
            <div className="group relative">
              <button
                type="button"
                onClick={() => setMinimized(true)}
                aria-label="Hide Sabi Mascot"
                title="Hide Mascot"
                className="absolute -top-1 -right-1 z-30 flex size-5 cursor-pointer items-center justify-center rounded-full border border-[#DEC9C2] bg-[#FFFFFF] text-[#6F5A56] opacity-70 shadow-xs transition-opacity hover:bg-[#593C3B] hover:text-[#FFF5F2] hover:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
              >
                <X className="size-2.5" />
              </button>

              {/* Cute Speech Bubble (flips tail side past midpoint so it never clips off-screen!) */}
              <AnimatePresence>
                {bubble && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.92 }}
                    className={cn(
                      "pointer-events-none absolute bottom-full z-30 mb-2 w-max max-w-[180px] rounded-xl border border-[#DEC9C2] bg-[#FFFFFF] px-3 py-1.5 text-[11px] font-semibold text-[#332725] shadow-md",
                      bubbleAlignRight ? "right-1" : "left-1"
                    )}
                  >
                    {bubble}
                    <span
                      className={cn(
                        "absolute -bottom-1.5 size-2.5 rotate-45 border-r border-b border-[#DEC9C2] bg-[#FFFFFF]",
                        bubbleAlignRight ? "right-4" : "left-4"
                      )}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Draggable & Animated Panda Body */}
              <motion.div
                ref={pandaRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                animate={bodyAnimate}
                transition={bodyTransition}
                className={cn(
                  "relative w-16 touch-none select-none sm:w-20 lg:w-24",
                  act === "dragging" ? "z-50 cursor-grabbing" : "cursor-grab"
                )}
                title="Click me to juggle, or drag & spin me!"
              >
                {/* Floating Musical Notes While Hip-Dancing */}
                {act === "dance" && (
                  <div className="pointer-events-none absolute -top-5 right-0 flex gap-1 text-sm font-bold text-[#593C3B]">
                    <motion.span
                      animate={{ y: [0, -10, 0], opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 1.2, repeat: Infinity }}
                    >
                      ♪
                    </motion.span>
                    <motion.span
                      animate={{ y: [0, -12, 0], opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1.4, repeat: Infinity, delay: 0.3 }}
                      className="text-[#D9A69C]"
                    >
                      ♫
                    </motion.span>
                  </div>
                )}

                {/* Circus Joker Juggling Gifts & Chocolates Orbit */}
                {act === "juggle" && (
                  <div className="pointer-events-none absolute inset-x-0 -top-9 flex h-12 items-center justify-center sm:-top-11">
                    {juggleItems.map((item) => {
                      const rad = ((juggleAngle + item.offset) * Math.PI) / 180;
                      const tx = Math.cos(rad) * 34;
                      const ty = Math.sin(rad) * 18;
                      return (
                        <div
                          key={`${item.kind}-${item.offset}`}
                          style={{
                            transform: `translate(${tx}px, ${ty}px) rotate(${juggleAngle * 1.4}deg)`,
                          }}
                          className="absolute"
                        >
                          {item.kind === "choco" ? (
                            <ChocolateBarSVG className="w-7 drop-shadow-sm sm:w-8" />
                          ) : (
                            <MiniGiftSVG className="w-6 drop-shadow-sm sm:w-7" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Dizzy Spinning Cartoon Stars Overhead */}
                {act === "dizzy" && (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1.15, repeat: Infinity, ease: "linear" }}
                    className="pointer-events-none absolute -top-5 left-1/2 flex size-16 -translate-x-1/2 items-center justify-center sm:size-20"
                  >
                    <DizzyStarSVG className="absolute top-0 left-1/2 size-4 -translate-x-1/2 sm:size-5" />
                    <DizzyStarSVG className="absolute right-0 bottom-2 size-3.5 sm:size-4" />
                    <DizzyStarSVG className="absolute bottom-2 left-0 size-3.5 sm:size-4" />
                  </motion.div>
                )}

                {/* Articulated Blinking & Scroll-Walking Sabi Mascot */}
                <RiggedPanda
                  pose={
                    (act === "scroll-walk" || act === "walk-to-rope" || act === "walk-home"
                      ? "walk"
                      : act === "pull-rope"
                        ? "pull"
                        : act === "dragging"
                          ? "surprised"
                          : act === "dizzy"
                            ? "dizzy"
                            : act === "dance"
                              ? "dance"
                              : act === "juggle"
                                ? "juggle"
                                : act === "wave"
                                  ? "wave"
                                  : "stand") as PandaPose
                  }
                  facing={facingRight ? "right" : "left"}
                  className="h-auto w-full drop-shadow-[0_8px_16px_rgba(89,60,59,0.2)]"
                />
              </motion.div>
            </div>
          )}
        </div>
      )}
    </PandaContext.Provider>
  );
}
