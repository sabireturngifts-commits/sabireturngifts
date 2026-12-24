import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ChocolateBarSVG,
  GiftBoxBaseSVG,
  GiftBoxLidSVG,
  MiniGiftSVG,
} from "@/components/mascot/MascotArtwork";

interface GiftPreloaderProps {
  onFinish: () => void;
  durationMs?: number;
}

type Stage = "sit" | "drop" | "walk" | "pull" | "burst";

const CONFETTI = [
  { id: 1, x: -165, y: -120, rot: -210, color: "#E14D5C", w: 12, h: 6 },
  { id: 2, x: -115, y: -175, rot: 140, color: "#F4B936", w: 8, h: 12 },
  { id: 3, x: -65, y: -195, rot: -160, color: "#593C3B", w: 11, h: 5 },
  { id: 4, x: 0, y: -210, rot: 220, color: "#D9A69C", w: 9, h: 13 },
  { id: 5, x: 70, y: -185, rot: -190, color: "#F4B936", w: 12, h: 6 },
  { id: 6, x: 125, y: -160, rot: 185, color: "#E14D5C", w: 8, h: 12 },
  { id: 7, x: 175, y: -115, rot: -240, color: "#593C3B", w: 12, h: 6 },
  { id: 8, x: -140, y: -60, rot: 150, color: "#D9A69C", w: 10, h: 6 },
  { id: 9, x: 145, y: -65, rot: -130, color: "#F4B936", w: 10, h: 6 },
  { id: 10, x: -35, y: -145, rot: 260, color: "#1A8744", w: 8, h: 10 },
  { id: 11, x: 40, y: -140, rot: -260, color: "#1A8744", w: 10, h: 6 },
  { id: 12, x: -95, y: -110, rot: 190, color: "#F4B936", w: 10, h: 10 },
  { id: 13, x: 95, y: -110, rot: -170, color: "#E14D5C", w: 10, h: 10 },
  { id: 14, x: 15, y: -170, rot: 120, color: "#593C3B", w: 7, h: 12 },
];

const BURST_ITEMS = [
  { id: "c1", kind: "choco", x: -125, y: -130, rot: -32, delay: 0 },
  { id: "g1", kind: "gift", x: -55, y: -168, rot: -16, delay: 0.04 },
  { id: "c2", kind: "choco", x: 18, y: -182, rot: 14, delay: 0.06 },
  { id: "g2", kind: "gift", x: 85, y: -150, rot: 26, delay: 0.03 },
  { id: "c3", kind: "choco", x: 138, y: -110, rot: 38, delay: 0.08 },
  { id: "g3", kind: "gift", x: -155, y: -85, rot: -42, delay: 0.07 },
];

export function GiftPreloader({ onFinish, durationMs = 4200 }: GiftPreloaderProps) {
  const [visible, setVisible] = useState(true);
  const [stage, setStage] = useState<Stage>("sit");

  useEffect(() => {
    const tDrop = setTimeout(() => setStage("drop"), 550);
    const tWalk = setTimeout(() => setStage("walk"), 1200);
    const tPull = setTimeout(() => setStage("pull"), 1850);
    const tBurst = setTimeout(() => setStage("burst"), 2700);
    const tExit = setTimeout(() => setVisible(false), durationMs);
    const tDone = setTimeout(() => onFinish(), durationMs + 500);

    return () => {
      clearTimeout(tDrop);
      clearTimeout(tWalk);
      clearTimeout(tPull);
      clearTimeout(tBurst);
      clearTimeout(tExit);
      clearTimeout(tDone);
    };
  }, [durationMs, onFinish]);

  const handleSkip = () => {
    setVisible(false);
    setTimeout(onFinish, 260);
  };

  // Left Panda coordinates & acting per storyboard stage
  const leftPandaAnim =
    stage === "sit"
      ? { x: -118, y: 0, rotate: 0, scaleY: 1 }
      : stage === "drop"
        ? { x: -118, y: [0, -14, 0], rotate: [0, -6, 0], scaleY: 1 }
        : stage === "walk"
          ? { x: -72, y: [0, -10, 0, -8, 0], rotate: [0, 8, -5, 6, 0], scaleY: 1 }
          : stage === "pull"
            ? {
                x: [-72, -98, -88, -106, -94, -110],
                y: [0, 4, 0, 5, 0, 4],
                rotate: [-4, -18, -12, -22, -14, -24],
                scaleY: 0.96,
              }
            : { x: -132, y: [0, -28, 0], rotate: [-18, -8, 0], scaleY: 1 };

  // Right Panda coordinates & acting per storyboard stage
  const rightPandaAnim =
    stage === "sit"
      ? { x: 118, y: 0, rotate: 0, scaleY: 1 }
      : stage === "drop"
        ? { x: 118, y: [0, -14, 0], rotate: [0, 6, 0], scaleY: 1 }
        : stage === "walk"
          ? { x: 72, y: [0, -10, 0, -8, 0], rotate: [0, -8, 5, -6, 0], scaleY: 1 }
          : stage === "pull"
            ? {
                x: [72, 98, 88, 106, 94, 110],
                y: [0, 4, 0, 5, 0, 4],
                rotate: [4, 18, 12, 22, 14, 24],
                scaleY: 0.96,
              }
            : { x: 132, y: [0, -28, 0], rotate: [18, 8, 0], scaleY: 1 };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.5, ease: [0.65, 0, 0.35, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#FFF5F2] px-4 text-[#332725]"
          role="status"
          aria-live="polite"
          aria-label="Opening Sabi Return Gifts"
        >
          <button
            type="button"
            onClick={handleSkip}
            className="absolute top-5 right-5 cursor-pointer rounded-full border border-[#DEC9C2] bg-white px-4 py-1.5 text-[11px] font-semibold tracking-[0.14em] text-[#593C3B] uppercase transition-colors hover:bg-[#593C3B] hover:text-[#FFF5F2]"
          >
            Skip
          </button>

          {/* Animated Stage */}
          <div className="relative flex h-[280px] w-full max-w-[420px] scale-[0.8] items-end justify-center sm:h-[310px] sm:scale-100">
            {/* Soft Ground Shadow */}
            <div className="pointer-events-none absolute bottom-3 h-4 w-[310px] rounded-full bg-[#593C3B]/10 blur-sm" />

            {/* Confetti Party Papers Burst */}
            {stage === "burst" &&
              CONFETTI.map((p) => (
                <motion.span
                  key={p.id}
                  initial={{ x: 0, y: -60, opacity: 1, rotate: 0, scale: 0.5 }}
                  animate={{
                    x: p.x,
                    y: [p.y - 30, p.y + 85],
                    opacity: [1, 1, 0],
                    rotate: p.rot,
                    scale: [0.6, 1.15, 0.9],
                  }}
                  transition={{ duration: 1.35, ease: "easeOut" }}
                  style={{
                    width: p.w,
                    height: p.h,
                    backgroundColor: p.color,
                  }}
                  className="pointer-events-none absolute bottom-10 z-30 rounded-[2px]"
                />
              ))}

            {/* Flying Chocolates & Mini Gifts Burst */}
            {stage === "burst" &&
              BURST_ITEMS.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ x: 0, y: -60, scale: 0.2, opacity: 0, rotate: 0 }}
                  animate={{
                    x: item.x,
                    y: [item.y, item.y + 38],
                    scale: [0.4, 1.15, 1],
                    opacity: [0, 1, 1],
                    rotate: item.rot,
                  }}
                  transition={{
                    duration: 1.05,
                    delay: item.delay,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="pointer-events-none absolute bottom-14 z-30"
                >
                  {item.kind === "choco" ? (
                    <ChocolateBarSVG className="w-16 drop-shadow-md" />
                  ) : (
                    <MiniGiftSVG className="w-12 drop-shadow-md" />
                  )}
                </motion.div>
              ))}

            {/* Center Gift Box (Drops from above, shakes during tug, pops open!) */}
            {stage !== "sit" && (
              <motion.div
                initial={{ y: -320, scale: 0.9 }}
                animate={
                  stage === "drop"
                    ? { y: 0, scaleX: [0.92, 1.12, 0.98, 1], scaleY: [1.1, 0.86, 1.03, 1] }
                    : stage === "walk"
                      ? { y: 0, scale: 1 }
                      : stage === "pull"
                        ? {
                            y: 0,
                            scaleX: [1, 1.12, 1.04, 1.18, 1.08, 1.24],
                            scaleY: [1, 0.92, 0.98, 0.88, 0.94, 0.84],
                            rotate: [0, -3, 3, -5, 5, -2],
                          }
                        : { y: 12, scale: 0.95, opacity: 0.85 }
                }
                transition={
                  stage === "drop"
                    ? { type: "spring", stiffness: 260, damping: 16 }
                    : { duration: stage === "pull" ? 0.85 : 0.4 }
                }
                className="relative z-10 mb-5 flex flex-col items-center"
              >
                {/* Detachable Lid */}
                <motion.div
                  animate={
                    stage === "burst"
                      ? { y: -150, x: -35, rotate: -48, opacity: 0, scale: 0.9 }
                      : stage === "pull"
                        ? { y: [0, -4, 0, -6, 0], rotate: [0, -3, 3, -4, 4] }
                        : { y: 0, rotate: 0, opacity: 1 }
                  }
                  transition={{ duration: stage === "burst" ? 0.65 : 0.7, ease: "easeOut" }}
                  className="-mb-3.5 w-[124px]"
                >
                  <GiftBoxLidSVG className="w-full drop-shadow-sm" />
                </motion.div>

                {/* Base */}
                <div className="w-[112px]">
                  <GiftBoxBaseSVG className="w-full drop-shadow-md" />
                </div>
              </motion.div>
            )}

            {/* Left Panda */}
            <motion.div
              animate={leftPandaAnim}
              transition={{ duration: stage === "pull" ? 0.85 : 0.6, ease: "easeInOut" }}
              className="absolute bottom-3 z-20 w-[108px]"
            >
              <img
                src="/images/mascot-panda.webp"
                alt="Panda opening gift box"
                className="h-auto w-full select-none drop-shadow-md"
                draggable={false}
              />
            </motion.div>

            {/* Right Panda (Mirrored to face inward!) */}
            <motion.div
              animate={rightPandaAnim}
              transition={{ duration: stage === "pull" ? 0.85 : 0.6, ease: "easeInOut" }}
              className="absolute bottom-3 z-20 w-[108px]"
            >
              <img
                src="/images/mascot-panda.webp"
                alt="Panda opening gift box"
                style={{ transform: "scaleX(-1)" }}
                className="h-auto w-full select-none drop-shadow-md"
                draggable={false}
              />
            </motion.div>
          </div>

          {/* Caption / Brand Reveal */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.55 }}
            className="mt-4 flex flex-col items-center text-center"
          >
            <h1 className="font-heading text-2xl font-medium tracking-tight text-[#332725] sm:text-3xl">
              Sabi Return Gifts
            </h1>
            <p className="mt-1.5 h-4 text-[11px] font-semibold tracking-[0.2em] text-[#593C3B] uppercase">
              {stage === "sit" && "Hello! Ready for a surprise?"}
              {stage === "drop" && "Ooh! A big gift arrived!"}
              {stage === "walk" && "Let's open it together..."}
              {stage === "pull" && "Pull... pull... almost!"}
              {stage === "burst" && "Chocolates & Gifts Unleashed!"}
            </p>
          </motion.div>

          {/* Progress Bar */}
          <div className="mt-6 h-[2px] w-48 overflow-hidden rounded-full bg-[#EBDCD7]">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: durationMs / 1000, ease: "linear" }}
              style={{ originX: 0 }}
              className="h-full w-full bg-[#593C3B]"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
