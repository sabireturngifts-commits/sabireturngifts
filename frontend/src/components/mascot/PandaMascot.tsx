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
import { cn } from "@/lib/utils";

type IdleAct = "idle" | "dance" | "juggle" | "wave" | "dizzy" | "dragging" | "pulling";

interface FlyingGift {
  id: number;
  kind: "gift" | "choco";
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
}

interface BurstSpark {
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
  "Want a chocolate? 🍫",
  "Ooh, great pick! 🎁",
  "Try spinning me! 🌀",
  "Check out our combos!",
  "Wheee~ gift juggle!",
];

export function PandaProvider({ children, active = true }: PandaProviderProps) {
  const [minimized, setMinimized] = useState(false);
  const [act, setAct] = useState<IdleAct>("wave");
  const [bubble, setBubble] = useState<string | null>(null);
  const [juggleAngle, setJuggleAngle] = useState(0);
  const [flights, setFlights] = useState<FlyingGift[]>([]);
  const [sparks, setSparks] = useState<BurstSpark[]>([]);

  // Drag / spin / dizzy state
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

  // Rope-pull dash position relative to bottom-left perch
  const [dashTarget, setDashTarget] = useState<{ x: number; y: number } | null>(null);
  const isPullingRef = useRef(false);
  const isDizzyRef = useRef(false);
  const pandaRef = useRef<HTMLDivElement>(null);
  const bubbleTimerRef = useRef<number | null>(null);
  const flightIdRef = useRef(1);

  const say = useCallback((message: string, durationMs = 2800) => {
    setBubble(message);
    if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
    bubbleTimerRef.current = window.setTimeout(() => setBubble(null), durationMs);
  }, []);

  // Greet visitor once storefront enters after preloader
  useEffect(() => {
    if (!active || minimized) return;
    const t = window.setTimeout(() => {
      say("Hi! Welcome to Sabi! 🎉", 4000);
      setAct("dance");
    }, 350);
    return () => window.clearTimeout(t);
  }, [active, minimized, say]);

  // Auto-cycle playful idle acts (hip dance, gift juggle, wave)
  useEffect(() => {
    if (!active || minimized) return;
    const acts: IdleAct[] = ["dance", "juggle", "idle", "wave", "juggle", "dance"];
    let idx = 0;
    const interval = window.setInterval(() => {
      if (dragRef.current.active || isDizzyRef.current || isPullingRef.current) return;
      idx = (idx + 1) % acts.length;
      setAct(acts[idx]);
    }, 6200);
    return () => window.clearInterval(interval);
  }, [active, minimized]);

  // Smooth circular rotation angle while juggling gifts like a circus joker
  useEffect(() => {
    if (act !== "juggle") return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setJuggleAngle((prev) => (prev + dt * 195) % 360);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [act]);

  const spawnFlight = useCallback((toX: number, toY: number) => {
    const rect = pandaRef.current?.getBoundingClientRect();
    const fromX = rect ? rect.left + rect.width * 0.5 : 56;
    const fromY = rect ? rect.top + rect.height * 0.4 : window.innerHeight - 72;
    const id = flightIdRef.current++;
    const kind: "gift" | "choco" = id % 2 === 0 ? "choco" : "gift";

    setFlights((prev) => [...prev.slice(-4), { id, kind, fromX, fromY, toX, toY }]);
    window.setTimeout(() => {
      setFlights((prev) => prev.filter((f) => f.id !== id));
      setSparks((prev) => [...prev, { id, x: toX, y: toY }]);
      window.setTimeout(() => {
        setSparks((prev) => prev.filter((s) => s.id !== id));
      }, 420);
    }, 340);
  }, []);

  const throwGiftAt = useCallback(
    (targetEl: HTMLElement | null) => {
      if (!active || minimized || isPullingRef.current || !targetEl) return;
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

  // Rope-pull dash choreography for "View More" buttons
  const pullRopeAt = useCallback(
    (targetEl: HTMLElement | null, onComplete: () => void) => {
      if (!active || minimized || !targetEl || isPullingRef.current) {
        onComplete();
        return;
      }

      const pandaRect = pandaRef.current?.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();
      if (!pandaRect) {
        onComplete();
        return;
      }

      // Move right next to the hanging rope underneath the button
      const baseLeft = pandaRect.left + pandaRect.width / 2;
      const baseTop = pandaRect.top + pandaRect.height / 2;
      const destX = Math.max(
        60,
        Math.min(window.innerWidth - 70, targetRect.left + targetRect.width / 2)
      );
      const destY = Math.max(
        80,
        Math.min(window.innerHeight - 60, targetRect.bottom + 28)
      );

      isPullingRef.current = true;
      setAct("pulling");
      say("I'll pull the rope! 🪢", 1400);
      setDashTarget({ x: destX - baseLeft, y: destY - baseTop });

      // Yank & spark burst, then execute navigation smoothly
      window.setTimeout(() => {
        setSparks((prev) => [
          ...prev,
          { id: flightIdRef.current++, x: targetRect.left + targetRect.width / 2, y: targetRect.bottom },
        ]);
      }, 360);

      window.setTimeout(() => {
        onComplete();
        setDashTarget(null);
        isPullingRef.current = false;
        setAct("dance");
      }, 650);
    },
    [active, minimized, say]
  );

  // Pointer drag / spin / drop -> Dizzy cartoon stars!
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isPullingRef.current) return;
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
      // Ignore if already released
    }
    const moved = dragRef.current.totalDist;
    dragRef.current.active = false;
    setDragOffset({ x: 0, y: 0 });
    setDragSpin(0);

    if (moved > 35) {
      // Trigger Dizzy Mode with spinning cartoon stars!
      isDizzyRef.current = true;
      setAct("dizzy");
      say("Whoa! I'm dizzy! ⭐", 3600);
      window.setTimeout(() => {
        isDizzyRef.current = false;
        setAct("dance");
      }, 3600);
    } else {
      // Quick happy tap -> juggle gifts + playful line
      setAct("juggle");
      say(FUN_LINES[Math.floor(Math.random() * FUN_LINES.length)], 2600);
    }
  };

  const juggleItems = [
    { kind: "gift" as const, offset: 0 },
    { kind: "choco" as const, offset: 120 },
    { kind: "gift" as const, offset: 240 },
  ];

  // Motion keyframes by current act
  const bodyAnimate =
    act === "dragging"
      ? {
          x: dragOffset.x,
          y: dragOffset.y,
          rotate: dragSpin,
          scale: 1.08,
        }
      : act === "pulling" && dashTarget
        ? {
            x: dashTarget.x,
            y: [dashTarget.y, dashTarget.y + 18, dashTarget.y - 6],
            rotate: [0, -14, 10, -8],
            scale: 1,
          }
        : act === "dizzy"
          ? {
              x: [0, -8, 8, -6, 6, 0],
              y: [0, -12, 0, -5, 0],
              rotate: [0, -14, 14, -10, 10, 0],
              scale: 1,
            }
          : act === "dance"
            ? {
                x: [0, -6, 6, -6, 6, 0],
                y: [0, -7, 0, -7, 0],
                rotate: [0, -9, 9, -9, 9, 0],
                scale: 1,
              }
            : act === "wave"
              ? {
                  x: 0,
                  y: [0, -5, 0],
                  rotate: [0, -8, 8, -5, 0],
                  scale: 1,
                }
              : act === "juggle"
                ? {
                    x: 0,
                    y: [0, -5, 0],
                    rotate: [0, -4, 4, 0],
                    scale: 1,
                  }
                : { x: 0, y: 0, rotate: 0, scale: 1 };

  const bodyTransition =
    act === "dragging"
      ? { duration: 0.04 }
      : act === "pulling"
        ? { duration: 0.55, ease: "easeInOut" as const }
        : act === "dizzy"
          ? { duration: 0.9, repeat: Infinity, ease: "easeInOut" as const }
          : act === "dance"
            ? { duration: 1.8, repeat: Infinity, ease: "easeInOut" as const }
            : act === "wave"
              ? { duration: 1.5, repeat: Infinity, ease: "easeInOut" as const }
              : { type: "spring" as const, stiffness: 260, damping: 20 };

  return (
    <PandaContext.Provider value={{ throwGiftAt, pullRopeAt, say }}>
      {children}

      {/* Flying Gift/Chocolate Projectiles (Zero Click Delay!) */}
      <div className="pointer-events-none fixed inset-0 z-[70] overflow-hidden">
        {flights.map((f) => (
          <motion.div
            key={f.id}
            initial={{
              x: f.fromX - 18,
              y: f.fromY - 18,
              scale: 0.45,
              rotate: -20,
              opacity: 1,
            }}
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

        {/* Pop Sparks on Hit */}
        {sparks.map((s) => (
          <motion.div
            key={`spark-${s.id}`}
            initial={{ x: s.x, y: s.y, scale: 0.4, opacity: 1 }}
            animate={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2"
          >
            <div className="relative size-10">
              <span className="absolute top-0 left-1/2 size-1.5 rounded-full bg-[#F4B936]" />
              <span className="absolute right-0 bottom-1 size-1.5 rounded-full bg-[#E14D5C]" />
              <span className="absolute bottom-1 left-0 size-1.5 rounded-full bg-[#593C3B]" />
              <span className="absolute top-1/2 right-1 size-1 rounded-full bg-[#D9A69C]" />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Left-Corner Interactive Panda Mascot */}
      {active && (
        <div
          data-panda-root="true"
          className="fixed bottom-3 left-3 z-40 sm:bottom-5 sm:left-5"
        >
          {minimized ? (
            <button
              type="button"
              onClick={() => {
                setMinimized(false);
                say("I'm back! 🎉", 2400);
              }}
              aria-label="Show Panda Mascot"
              className="flex cursor-pointer items-center gap-1.5 rounded-full border border-[#DEC9C2] bg-[#FFFFFF] px-3 py-1.5 text-[11px] font-semibold text-[#593C3B] shadow-md transition-transform hover:scale-105"
            >
              <img
                src="/images/mascot-panda.webp"
                alt=""
                className="size-5 object-contain"
              />
              <span>Panda</span>
              <ArrowRight className="size-3" />
            </button>
          ) : (
            <div className="group relative">
              {/* Tiny Hide Toggle */}
              <button
                type="button"
                onClick={() => setMinimized(true)}
                aria-label="Hide Panda Mascot"
                title="Hide Panda"
                className="absolute -top-1 -right-1 z-30 flex size-5 cursor-pointer items-center justify-center rounded-full border border-[#DEC9C2] bg-[#FFFFFF] text-[#6F5A56] opacity-70 shadow-xs transition-opacity hover:bg-[#593C3B] hover:text-[#FFF5F2] hover:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
              >
                <X className="size-2.5" />
              </button>

              {/* Cute Speech Bubble */}
              <AnimatePresence>
                {bubble && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.92 }}
                    className="pointer-events-none absolute bottom-full left-1 z-30 mb-2 w-max max-w-[180px] rounded-xl border border-[#DEC9C2] bg-[#FFFFFF] px-3 py-1.5 text-[11px] font-semibold text-[#332725] shadow-md"
                  >
                    {bubble}
                    <span className="absolute -bottom-1.5 left-4 size-2.5 rotate-45 border-r border-b border-[#DEC9C2] bg-[#FFFFFF]" />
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
                  act === "dragging" ? "cursor-grabbing z-50" : "cursor-grab"
                )}
                title="Click me to juggle, or drag & spin me!"
              >
                {/* Circus Joker Juggling Gifts & Chocolates Orbit */}
                {act === "juggle" && (
                  <div className="pointer-events-none absolute inset-x-0 -top-9 flex h-12 items-center justify-center sm:-top-11">
                    {juggleItems.map((item) => {
                      const rad = ((juggleAngle + item.offset) * Math.PI) / 180;
                      const rx = 34;
                      const ry = 18;
                      const tx = Math.cos(rad) * rx;
                      const ty = Math.sin(rad) * ry;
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

                {/* Transparent Cutout Baby Panda Image */}
                <img
                  src="/images/mascot-panda.webp"
                  alt="Sabi Panda Mascot"
                  draggable={false}
                  className="h-auto w-full drop-shadow-[0_8px_16px_rgba(89,60,59,0.22)]"
                />
              </motion.div>
            </div>
          )}
        </div>
      )}
    </PandaContext.Provider>
  );
}
