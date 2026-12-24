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
    }, durationMs + 500);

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
          exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.55, ease: [0.65, 0, 0.35, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#FFF5F2] px-6 text-[#332725]"
          role="status"
          aria-live="polite"
          aria-label="Opening Sabi Return Gifts"
        >
          <button
            type="button"
            onClick={handleSkip}
            className="absolute top-6 right-6 cursor-pointer border-b border-[#6F5A56]/50 pb-0.5 text-[11px] font-medium tracking-[0.16em] text-[#6F5A56] uppercase transition-colors hover:border-[#593C3B] hover:text-[#593C3B]"
          >
            Skip
          </button>

          {/* Creative Ribbon Unfurl + Circular Brand Seal Reveal */}
          <div className="relative flex flex-col items-center">
            {/* Horizontal silk ribbon drawing outward */}
            <div className="relative flex items-center justify-center">
              <motion.div
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                className="absolute h-px w-64 origin-center bg-[#D9A69C] sm:w-80"
              />

              {/* Outer delicate hairline ring spinning slowly into place */}
              <motion.div
                initial={{ scale: 0.72, opacity: 0, rotate: -45 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="relative flex size-24 items-center justify-center rounded-full border border-[#D9A69C] bg-[#FFF5F2] p-2 sm:size-28"
              >
                {/* Inner SR Monogram Seal */}
                <motion.div
                  initial={{ scale: 0.82, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.25, duration: 0.65, ease: "easeOut" }}
                  className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border border-[#593C3B]/40 bg-[#0e0b09] p-1 shadow-sm"
                >
                  <img
                    src="/images/logo-sr-gold.jpg"
                    alt="SR Monogram"
                    className="h-full w-full rounded-full object-contain object-center"
                  />
                </motion.div>
              </motion.div>
            </div>

            {/* Staggered Editorial Brand Name Reveal */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 overflow-hidden text-center"
            >
              <h1 className="font-heading text-3xl font-medium tracking-tight text-[#332725] sm:text-4xl">
                Sabi Return Gifts
              </h1>
            </motion.div>

            {/* Masked Subtitle Reveal */}
            <div className="mt-2.5 overflow-hidden">
              <motion.p
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.9, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="text-[11px] font-medium tracking-[0.26em] text-[#593C3B] uppercase"
              >
                Thoughtfully Crafted Keepsakes
              </motion.p>
            </div>

            {/* Minimal Cocoa Progress Hairline */}
            <div className="mt-9 h-[1.5px] w-48 overflow-hidden bg-[#EBDCD7]">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: durationMs / 1000, ease: "linear" }}
                style={{ originX: 0 }}
                className="h-full w-full bg-[#593C3B]"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
