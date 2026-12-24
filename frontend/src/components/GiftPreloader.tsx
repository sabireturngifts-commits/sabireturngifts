import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ChocolateBarSVG,
  GiftBoxBaseSVG,
  GiftBoxLidSVG,
  MiniGiftSVG,
} from "@/components/mascot/MascotArtwork";
import { RiggedPanda, type PandaPose } from "@/components/mascot/RiggedPanda";

interface GiftPreloaderProps {
  onFinish: () => void;
  durationMs?: number;
  isDataReady?: boolean;
}

type Stage = "sit" | "drop" | "walk" | "pull" | "burst";

const CONFETTI = [
  { id: 1, x: -175, y: -125, rot: -220, color: "#E14D5C", w: 12, h: 6 },
  { id: 2, x: -125, y: -180, rot: 145, color: "#F4B936", w: 8, h: 12 },
  { id: 3, x: -72, y: -200, rot: -170, color: "#593C3B", w: 11, h: 5 },
  { id: 4, x: -10, y: -215, rot: 225, color: "#D9A69C", w: 9, h: 13 },
  { id: 5, x: 65, y: -190, rot: -195, color: "#F4B936", w: 12, h: 6 },
  { id: 6, x: 130, y: -165, rot: 190, color: "#E14D5C", w: 8, h: 12 },
  { id: 7, x: 180, y: -120, rot: -245, color: "#593C3B", w: 12, h: 6 },
  { id: 8, x: -150, y: -55, rot: 155, color: "#D9A69C", w: 10, h: 6 },
  { id: 9, x: 150, y: -60, rot: -135, color: "#F4B936", w: 10, h: 6 },
  { id: 10, x: -40, y: -150, rot: 265, color: "#1A8744", w: 8, h: 10 },
  { id: 11, x: 42, y: -145, rot: -265, color: "#1A8744", w: 10, h: 6 },
  { id: 12, x: -98, y: -115, rot: 195, color: "#F4B936", w: 10, h: 10 },
  { id: 13, x: 98, y: -115, rot: -175, color: "#E14D5C", w: 10, h: 10 },
  { id: 14, x: 18, y: -175, rot: 125, color: "#593C3B", w: 7, h: 12 },
  { id: 15, x: -142, y: -148, rot: 290, color: "#F4B936", w: 9, h: 5 },
  { id: 16, x: 148, y: -142, rot: -290, color: "#D9A69C", w: 9, h: 5 },
];

const BURST_ITEMS = [
  { id: "c1", kind: "choco", x: -130, y: -135, rot: -32, delay: 0 },
  { id: "g1", kind: "gift", x: -58, y: -174, rot: -16, delay: 0.04 },
  { id: "c2", kind: "choco", x: 16, y: -188, rot: 14, delay: 0.06 },
  { id: "g2", kind: "gift", x: 88, y: -156, rot: 26, delay: 0.03 },
  { id: "c3", kind: "choco", x: 144, y: -114, rot: 38, delay: 0.08 },
  { id: "g3", kind: "gift", x: -158, y: -86, rot: -42, delay: 0.07 },
];

export function GiftPreloader({
  onFinish,
  durationMs = 4000,
  isDataReady = true,
}: GiftPreloaderProps) {
  const [visible, setVisible] = useState(true);
  const [stage, setStage] = useState<Stage>("sit");
  const [minTimeDone, setMinTimeDone] = useState(false);

  useEffect(() => {
    const tDrop = setTimeout(() => setStage("drop"), 480);
    const tWalk = setTimeout(() => setStage("walk"), 1080);
    const tPull = setTimeout(() => setStage("pull"), 1820);
    const tBurst = setTimeout(() => setStage("burst"), 2720);
    const tMin = setTimeout(() => setMinTimeDone(true), durationMs);

    return () => {
      clearTimeout(tDrop);
      clearTimeout(tWalk);
      clearTimeout(tPull);
      clearTimeout(tBurst);
      clearTimeout(tMin);
    };
  }, [durationMs]);

  // Wait gently for live data after the burst (max +2.5s extra wait) so users NEVER see a blank skeleton page!
  useEffect(() => {
    if (!minTimeDone) return;
    if (isDataReady) {
      setVisible(false);
      const tDone = setTimeout(() => onFinish(), 480);
      return () => clearTimeout(tDone);
    }
    const maxGrace = setTimeout(() => {
      setVisible(false);
      setTimeout(() => onFinish(), 480);
    }, 2600);
    return () => clearTimeout(maxGrace);
  }, [minTimeDone, isDataReady, onFinish]);

  const handleSkip = () => {
    setVisible(false);
    setTimeout(onFinish, 260);
  };

  // Authentic bouncy waddle-walk & strain-pull keyframes
  const leftPandaAnim =
    stage === "sit"
      ? { x: -128, y: 0, rotate: 0, scaleY: 1, scaleX: 1 }
      : stage === "drop"
        ? { x: -128, y: [0, -18, 0], rotate: [0, -8, 0], scaleY: [1, 1.06, 0.94, 1], scaleX: 1 }
        : stage === "walk"
          ? {
              x: [-128, -114, -100, -86, -72],
              y: [0, -16, 0, -16, 0],
              rotate: [-10, 10, -10, 10, 0],
              scaleY: [0.95, 1.08, 0.94, 1.08, 1],
              scaleX: [1.04, 0.96, 1.04, 0.96, 1],
            }
          : stage === "pull"
            ? {
                x: [-72, -102, -88, -108, -94, -114],
                y: [0, 5, 0, 6, 0, 5],
                rotate: [-4, -20, -12, -24, -15, -26],
                scaleY: [1, 0.92, 0.98, 0.9, 0.96, 0.88],
                scaleX: [1, 1.05, 1.02, 1.06, 1.03, 1.08],
              }
            : { x: -136, y: [0, -32, 0, -12, 0], rotate: [-18, -6, 6, 0], scaleY: 1, scaleX: 1 };

  const rightPandaAnim =
    stage === "sit"
      ? { x: 128, y: 0, rotate: 0, scaleY: 1, scaleX: 1 }
      : stage === "drop"
        ? { x: 128, y: [0, -18, 0], rotate: [0, 8, 0], scaleY: [1, 1.06, 0.94, 1], scaleX: 1 }
        : stage === "walk"
          ? {
              x: [128, 114, 100, 86, 72],
              y: [0, -16, 0, -16, 0],
              rotate: [10, -10, 10, -10, 0],
              scaleY: [0.95, 1.08, 0.94, 1.08, 1],
              scaleX: [1.04, 0.96, 1.04, 0.96, 1],
            }
          : stage === "pull"
            ? {
                x: [72, 102, 88, 108, 94, 114],
                y: [0, 5, 0, 6, 0, 5],
                rotate: [4, 20, 12, 24, 15, 26],
                scaleY: [1, 0.92, 0.98, 0.9, 0.96, 0.88],
                scaleX: [1, 1.05, 1.02, 1.06, 1.03, 1.08],
              }
            : { x: 136, y: [0, -32, 0, -12, 0], rotate: [18, 6, -6, 0], scaleY: 1, scaleX: 1 };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.48, ease: [0.65, 0, 0.35, 1] }}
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
          <div className="relative flex h-[280px] w-full max-w-[440px] scale-[0.8] items-end justify-center sm:h-[320px] sm:scale-100">
            {/* Soft Ground Shadow */}
            <div className="pointer-events-none absolute bottom-3 h-4 w-[330px] rounded-full bg-[#593C3B]/10 blur-sm" />

            {/* Dust Puffs While Waddle-Walking */}
            {stage === "walk" && (
              <>
                <motion.span
                  initial={{ x: -120, y: 0, scale: 0.4, opacity: 0.8 }}
                  animate={{ x: -135, y: -12, scale: 1.5, opacity: 0 }}
                  transition={{ duration: 0.55, repeat: 2 }}
                  className="pointer-events-none absolute bottom-4 size-4 rounded-full bg-[#DEC9C2]"
                />
                <motion.span
                  initial={{ x: 120, y: 0, scale: 0.4, opacity: 0.8 }}
                  animate={{ x: 135, y: -12, scale: 1.5, opacity: 0 }}
                  transition={{ duration: 0.55, repeat: 2 }}
                  className="pointer-events-none absolute bottom-4 size-4 rounded-full bg-[#DEC9C2]"
                />
              </>
            )}

            {/* Comedic Tug Strain Sweat-Drops & Zigzags */}
            {stage === "pull" && (
              <>
                <motion.span
                  animate={{ y: [-4, -18], x: [-8, -18], opacity: [1, 0], scale: [0.8, 1.1] }}
                  transition={{ duration: 0.45, repeat: Infinity }}
                  className="pointer-events-none absolute bottom-28 left-[14%] z-30 size-2.5 rounded-full bg-[#5BA4CF]"
                />
                <motion.span
                  animate={{ y: [-4, -18], x: [8, 18], opacity: [1, 0], scale: [0.8, 1.1] }}
                  transition={{ duration: 0.45, repeat: Infinity }}
                  className="pointer-events-none absolute right-[14%] bottom-28 z-30 size-2.5 rounded-full bg-[#5BA4CF]"
                />
                <motion.div
                  animate={{ opacity: [0.4, 1, 0.4], scale: [0.95, 1.12, 0.95] }}
                  transition={{ duration: 0.25, repeat: Infinity }}
                  className="pointer-events-none absolute bottom-24 z-30 text-sm font-black tracking-widest text-[#E14D5C]"
                >
                  ⚡ ⚡
                </motion.div>
              </>
            )}

            {/* Confetti Party Papers Burst */}
            {stage === "burst" &&
              CONFETTI.map((p) => (
                <motion.span
                  key={p.id}
                  initial={{ x: 0, y: -60, opacity: 1, rotate: 0, scale: 0.5 }}
                  animate={{
                    x: p.x,
                    y: [p.y - 30, p.y + 90],
                    opacity: [1, 1, 0],
                    rotate: p.rot,
                    scale: [0.6, 1.18, 0.9],
                  }}
                  transition={{ duration: 1.35, ease: "easeOut" }}
                  style={{ width: p.w, height: p.h, backgroundColor: p.color }}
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
                    scale: [0.4, 1.18, 1],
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

            {/* Center Gift Box */}
            {stage !== "sit" && (
              <motion.div
                initial={{ y: -320, scale: 0.9 }}
                animate={
                  stage === "drop"
                    ? { y: 0, scaleX: [0.92, 1.14, 0.98, 1], scaleY: [1.1, 0.84, 1.04, 1] }
                    : stage === "walk"
                      ? { y: 0, scale: 1 }
                      : stage === "pull"
                        ? {
                            y: 0,
                            scaleX: [1, 1.14, 1.04, 1.2, 1.08, 1.26],
                            scaleY: [1, 0.9, 0.97, 0.86, 0.93, 0.82],
                            rotate: [0, -4, 4, -6, 6, -3],
                          }
                        : { y: 12, scale: 0.95, opacity: 0.85 }
                }
                transition={
                  stage === "drop"
                    ? { type: "spring", stiffness: 260, damping: 16 }
                    : { duration: stage === "pull" ? 0.88 : 0.4 }
                }
                className="relative z-10 mb-5 flex flex-col items-center"
              >
                <motion.div
                  animate={
                    stage === "burst"
                      ? { y: -155, x: -35, rotate: -50, opacity: 0, scale: 0.9 }
                      : stage === "pull"
                        ? { y: [0, -5, 0, -7, 0], rotate: [0, -3, 3, -5, 5] }
                        : { y: 0, rotate: 0, opacity: 1 }
                  }
                  transition={{ duration: stage === "burst" ? 0.65 : 0.7, ease: "easeOut" }}
                  className="-mb-3.5 w-[124px]"
                >
                  <GiftBoxLidSVG className="w-full drop-shadow-sm" />
                </motion.div>
                <div className="w-[112px]">
                  <GiftBoxBaseSVG className="w-full drop-shadow-md" />
                </div>
              </motion.div>
            )}

            {/* Left Articulated Panda */}
            <motion.div
              animate={leftPandaAnim}
              transition={{
                duration: stage === "walk" ? 0.72 : stage === "pull" ? 0.88 : 0.55,
                ease: "easeInOut",
              }}
              className="absolute bottom-2 z-20 w-[112px]"
            >
              <RiggedPanda
                pose={
                  (stage === "sit"
                    ? "sit"
                    : stage === "drop"
                      ? "surprised"
                      : stage === "walk"
                        ? "walk"
                        : stage === "pull"
                          ? "pull"
                          : "celebrate") as PandaPose
                }
                facing="right"
                className="h-auto w-full drop-shadow-md"
              />
            </motion.div>

            {/* Right Articulated Panda (Mirrored facing left toward gift!) */}
            <motion.div
              animate={rightPandaAnim}
              transition={{
                duration: stage === "walk" ? 0.72 : stage === "pull" ? 0.88 : 0.55,
                ease: "easeInOut",
              }}
              className="absolute bottom-2 z-20 w-[112px]"
            >
              <RiggedPanda
                pose={
                  (stage === "sit"
                    ? "sit"
                    : stage === "drop"
                      ? "surprised"
                      : stage === "walk"
                        ? "walk"
                        : stage === "pull"
                          ? "pull"
                          : "celebrate") as PandaPose
                }
                facing="left"
                className="h-auto w-full drop-shadow-md"
              />
            </motion.div>
          </div>

          {/* Brand & Live Stage Line */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="mt-4 flex flex-col items-center text-center"
          >
            <h1 className="font-heading text-2xl font-medium tracking-tight text-[#332725] sm:text-3xl">
              Sabi Return Gifts
            </h1>
            <p className="mt-1.5 h-4 text-[11px] font-semibold tracking-[0.2em] text-[#593C3B] uppercase">
              {stage === "sit" && "Hello! Ready for a surprise?"}
              {stage === "drop" && "Ooh! A big gift arrived!"}
              {stage === "walk" && "Waddle... waddle..."}
              {stage === "pull" && "Pull... pull... almost!"}
              {stage === "burst" &&
                (minTimeDone && !isDataReady
                  ? "Unwrapping your gifts..."
                  : "Chocolates & Gifts Unleashed!")}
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
