import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

interface GiftPreloaderProps {
  onFinish: () => void;
  durationMs?: number;
}

const SPARKLES = [
  { id: 1, x: -58, y: -62, delay: 0.75, size: 10 },
  { id: 2, x: 56, y: -56, delay: 0.85, size: 12 },
  { id: 3, x: -34, y: -92, delay: 0.9, size: 8 },
  { id: 4, x: 32, y: -88, delay: 0.8, size: 9 },
  { id: 5, x: 0, y: -108, delay: 0.95, size: 13 },
  { id: 6, x: -72, y: -28, delay: 1.0, size: 7 },
  { id: 7, x: 74, y: -30, delay: 1.05, size: 8 },
  { id: 8, x: -18, y: -66, delay: 1.1, size: 6 },
  { id: 9, x: 20, y: -70, delay: 1.05, size: 7 },
];

export function GiftPreloader({ onFinish, durationMs = 3000 }: GiftPreloaderProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const exitTimer = setTimeout(() => {
      setVisible(false);
    }, durationMs);

    const removeTimer = setTimeout(() => {
      onFinish();
    }, durationMs + 480);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(removeTimer);
    };
  }, [durationMs, onFinish]);

  const handleSkip = () => {
    setVisible(false);
    setTimeout(onFinish, 300);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.45, ease: "easeInOut" }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#111111] px-6 text-[#F7F4ED]"
          role="status"
          aria-live="polite"
          aria-label="Opening Sabi Return Gifts"
        >
          {/* Ambient Luxury Gold Radial Spotlight */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 44%, rgba(212,175,106,0.18) 0%, rgba(212,175,106,0.04) 36%, rgba(17,17,17,0) 70%)",
            }}
          />

          <button
            type="button"
            onClick={handleSkip}
            className="absolute top-5 right-5 cursor-pointer rounded-full border border-[#D4AF6A]/35 bg-[#1C1B18] px-3.5 py-1 text-[11px] font-semibold tracking-wider text-[#D4AF6A] uppercase transition-colors hover:border-[#D4AF6A] hover:bg-[#252525]"
          >
            Skip
          </button>

          {/* Animated Luxury Gift Box SVG */}
          <div className="relative flex h-44 w-44 items-center justify-center">
            {/* Rising Gold Sparkles */}
            {SPARKLES.map((s) => (
              <motion.svg
                key={s.id}
                viewBox="0 0 24 24"
                style={{ width: s.size, height: s.size }}
                initial={{ opacity: 0, x: 0, y: 8, scale: 0 }}
                animate={{
                  opacity: [0, 1, 1, 0],
                  x: s.x,
                  y: s.y,
                  scale: [0, 1.15, 0.9, 0],
                  rotate: [0, 90, 180],
                }}
                transition={{
                  duration: 1.5,
                  delay: s.delay,
                  ease: "easeOut",
                }}
                className="pointer-events-none absolute text-[#E6C98E]"
                fill="currentColor"
              >
                <path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6L12 1z" />
              </motion.svg>
            ))}

            {/* Soft expanding halo ring */}
            <motion.div
              initial={{ scale: 0.65, opacity: 0 }}
              animate={{ scale: [0.65, 1.18, 1.05], opacity: [0, 0.55, 0.18] }}
              transition={{ duration: 1.8, delay: 0.35, ease: "easeOut" }}
              className="pointer-events-none absolute size-36 rounded-full border border-[#D4AF6A]/40"
            />

            <motion.div
              initial={{ scale: 0.72, y: 18, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 18 }}
              className="relative flex flex-col items-center"
            >
              {/* Gift Box Lid (lifts & tilts open smoothly) */}
              <motion.svg
                width="116"
                height="44"
                viewBox="0 0 116 44"
                fill="none"
                initial={{ y: 12, rotate: 0 }}
                animate={{ y: -12, rotate: -11 }}
                transition={{
                  delay: 0.72,
                  duration: 0.7,
                  type: "spring",
                  stiffness: 170,
                  damping: 14,
                }}
                style={{ originX: 0.25, originY: 1 }}
                className="relative z-20 -mb-2 drop-shadow-[0_6px_18px_rgba(212,175,106,0.28)]"
              >
                {/* Bow left & right loops */}
                <path
                  d="M58 22 C44 4, 24 6, 30 20 C33 25, 47 24, 58 22 Z"
                  fill="url(#goldBowGrad)"
                />
                <path
                  d="M58 22 C72 4, 92 6, 86 20 C83 25, 69 24, 58 22 Z"
                  fill="url(#goldBowGrad)"
                />
                {/* Bow knot */}
                <circle cx="58" cy="21" r="5" fill="#F2D8A0" />
                {/* Lid rim */}
                <rect
                  x="8"
                  y="22"
                  width="100"
                  height="18"
                  rx="4"
                  fill="#252525"
                  stroke="#D4AF6A"
                  strokeWidth="2"
                />
                {/* Lid center vertical ribbon */}
                <rect x="51" y="22" width="14" height="18" fill="url(#goldRibbonGrad)" />
                <defs>
                  <linearGradient id="goldBowGrad" x1="28" y1="6" x2="88" y2="26" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#B9924A" />
                    <stop offset="50%" stopColor="#F2D8A0" />
                    <stop offset="100%" stopColor="#D4AF6A" />
                  </linearGradient>
                  <linearGradient id="goldRibbonGrad" x1="51" y1="22" x2="65" y2="40" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#B9924A" />
                    <stop offset="50%" stopColor="#F2D8A0" />
                    <stop offset="100%" stopColor="#C9A258" />
                  </linearGradient>
                </defs>
              </motion.svg>

              {/* Emerging Golden Light Glow inside Box */}
              <motion.div
                initial={{ opacity: 0, scaleX: 0.4 }}
                animate={{ opacity: [0, 0.9, 0.55], scaleX: [0.4, 1.15, 1] }}
                transition={{ delay: 0.78, duration: 0.9, ease: "easeOut" }}
                className="pointer-events-none relative z-10 -mb-2 h-5 w-20 rounded-full bg-[#D4AF6A]/65 blur-md"
              />

              {/* Gift Box Base */}
              <svg
                width="104"
                height="66"
                viewBox="0 0 104 66"
                fill="none"
                className="relative z-10 drop-shadow-[0_14px_30px_rgba(0,0,0,0.65)]"
              >
                <rect
                  x="6"
                  y="2"
                  width="92"
                  height="60"
                  rx="6"
                  fill="#1E1E1E"
                  stroke="#D4AF6A"
                  strokeWidth="2"
                />
                {/* Subtle luxury sheen */}
                <rect x="8" y="4" width="88" height="10" rx="4" fill="#D4AF6A" fillOpacity="0.1" />
                {/* Vertical Satin Gold Ribbon */}
                <rect x="45" y="2" width="14" height="60" fill="url(#boxRibbonGrad)" />
                {/* Horizontal Satin Gold Ribbon */}
                <rect x="6" y="26" width="92" height="10" fill="url(#boxRibbonGrad)" fillOpacity="0.92" />
                <defs>
                  <linearGradient id="boxRibbonGrad" x1="45" y1="2" x2="59" y2="62" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#B9924A" />
                    <stop offset="50%" stopColor="#F2D8A0" />
                    <stop offset="100%" stopColor="#C9A258" />
                  </linearGradient>
                </defs>
              </svg>
            </motion.div>
          </div>

          {/* Brand Lockup Reveal */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.65, ease: "easeOut" }}
            className="mt-4 flex flex-col items-center text-center"
          >
            <div className="flex items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#D4AF6A] bg-[#0e0b09] p-0.5 shadow-[0_0_20px_rgba(212,175,106,0.3)]">
                <img
                  src="/images/logo-sr-gold.jpg"
                  alt="SR Gold Monogram"
                  className="h-full w-full rounded-full object-contain object-center"
                />
              </div>
              <h1 className="font-heading text-2xl font-bold tracking-wide text-[#F7F4ED] sm:text-3xl">
                Sabi Return Gifts
              </h1>
            </div>

            <div className="gold-divider mt-3 w-40" />

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.95, duration: 0.6 }}
              className="mt-2.5 text-[11px] font-medium tracking-[0.26em] text-[#D4AF6A] uppercase"
            >
              Unwrapping Luxury Memories
            </motion.p>
          </motion.div>

          {/* 3-Second Champagne Gold Progress Line */}
          <div className="mt-8 h-[2px] w-52 overflow-hidden rounded-full bg-[#252525]">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: durationMs / 1000, ease: "linear" }}
              style={{ originX: 0 }}
              className="h-full w-full bg-gradient-to-r from-[#B9924A] via-[#F2D8A0] to-[#D4AF6A]"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
