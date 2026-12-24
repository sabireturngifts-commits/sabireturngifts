import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

interface GiftPreloaderProps {
  onFinish: () => void;
  durationMs?: number;
}

export function GiftPreloader({ onFinish, durationMs = 3000 }: GiftPreloaderProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const exitTimer = setTimeout(() => {
      setVisible(false);
    }, durationMs);

    const removeTimer = setTimeout(() => {
      onFinish();
    }, durationMs + 420);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(removeTimer);
    };
  }, [durationMs, onFinish]);

  const handleSkip = () => {
    setVisible(false);
    setTimeout(onFinish, 260);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: "easeInOut" }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#FFF5F2] px-6 text-[#332725]"
          role="status"
          aria-live="polite"
          aria-label="Opening Sabi Return Gifts"
        >
          <button
            type="button"
            onClick={handleSkip}
            className="absolute top-6 right-6 cursor-pointer border-b border-[#6F5A56]/50 pb-0.5 text-[11px] font-medium tracking-[0.14em] text-[#6F5A56] uppercase transition-colors hover:border-[#593C3B] hover:text-[#593C3B]"
          >
            Skip
          </button>

          {/* Minimal Botanical Gift Box Opening Animation */}
          <div className="relative flex h-36 w-36 items-center justify-center">
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="relative flex flex-col items-center"
            >
              {/* Gift Box Lid */}
              <motion.svg
                width="108"
                height="40"
                viewBox="0 0 108 40"
                fill="none"
                initial={{ y: 10, rotate: 0 }}
                animate={{ y: -9, rotate: -8 }}
                transition={{
                  delay: 0.65,
                  duration: 0.65,
                  type: "spring",
                  stiffness: 150,
                  damping: 16,
                }}
                style={{ originX: 0.2, originY: 1 }}
                className="relative z-20 -mb-2"
              >
                {/* Clean sage bow */}
                <path
                  d="M54 20 C41 4, 24 6, 29 18 C32 22, 44 22, 54 20 Z"
                  fill="#D9A69C"
                  stroke="#593C3B"
                  strokeWidth="1.75"
                />
                <path
                  d="M54 20 C67 4, 84 6, 79 18 C76 22, 64 22, 54 20 Z"
                  fill="#D9A69C"
                  stroke="#593C3B"
                  strokeWidth="1.75"
                />
                <circle cx="54" cy="19" r="3.5" fill="#593C3B" />
                {/* Lid */}
                <rect
                  x="8"
                  y="20"
                  width="92"
                  height="16"
                  rx="2"
                  fill="#FFFFFF"
                  stroke="#593C3B"
                  strokeWidth="1.75"
                />
                <rect x="48" y="20" width="12" height="16" fill="#D9A69C" />
                <line x1="48" y1="20" x2="48" y2="36" stroke="#593C3B" strokeWidth="1.25" />
                <line x1="60" y1="20" x2="60" y2="36" stroke="#593C3B" strokeWidth="1.25" />
              </motion.svg>

              {/* Soft botanical sprig emerging from inside box */}
              <motion.svg
                width="44"
                height="22"
                viewBox="0 0 44 22"
                fill="none"
                initial={{ opacity: 0, y: 12, scale: 0.7 }}
                animate={{ opacity: 1, y: -4, scale: 1 }}
                transition={{ delay: 0.85, duration: 0.6, ease: "easeOut" }}
                className="relative z-10 -mb-3"
              >
                <path d="M22 20 C16 12, 8 10, 4 12 C9 17, 15 19, 22 20 Z" fill="#D9A69C" />
                <path d="M22 20 C28 12, 36 10, 40 12 C35 17, 29 19, 22 20 Z" fill="#D9A69C" />
                <path d="M22 20 C20 11, 21 5, 22 2 C23 5, 24 11, 22 20 Z" fill="#593C3B" />
              </motion.svg>

              {/* Gift Box Base */}
              <svg
                width="96"
                height="58"
                viewBox="0 0 96 58"
                fill="none"
                className="relative z-10"
              >
                <rect
                  x="6"
                  y="2"
                  width="84"
                  height="52"
                  rx="2"
                  fill="#FFFFFF"
                  stroke="#593C3B"
                  strokeWidth="1.75"
                />
                {/* Sage ribbon cross */}
                <rect x="42" y="2" width="12" height="52" fill="#D9A69C" />
                <rect x="6" y="23" width="84" height="10" fill="#D9A69C" fillOpacity="0.85" />
                <line x1="42" y1="2" x2="42" y2="54" stroke="#593C3B" strokeWidth="1.25" />
                <line x1="54" y1="2" x2="54" y2="54" stroke="#593C3B" strokeWidth="1.25" />
              </svg>
            </motion.div>
          </div>

          {/* Clean Editorial Brand Lockup */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6, ease: "easeOut" }}
            className="mt-4 flex flex-col items-center text-center"
          >
            <div className="flex items-center gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#593C3B]/40 bg-[#0e0b09] p-0.5">
                <img
                  src="/images/logo-sr-gold.jpg"
                  alt="SR Monogram"
                  className="h-full w-full rounded-full object-contain object-center"
                />
              </div>
              <h1 className="font-heading text-2xl font-medium tracking-tight text-[#332725] sm:text-3xl">
                Sabi Return Gifts
              </h1>
            </div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.85, duration: 0.55 }}
              className="mt-2.5 text-[11px] font-medium tracking-[0.22em] text-[#593C3B] uppercase"
            >
              Thoughtful Celebrations, Crafted to Keep
            </motion.p>
          </motion.div>

          {/* 3-Second Minimal Emerald Hairline Progress */}
          <div className="mt-8 h-[1.5px] w-48 overflow-hidden bg-[#DEC9C2]">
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
