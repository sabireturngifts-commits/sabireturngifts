import { motion } from "motion/react";
import {
  ChocolateBarSVG,
  MiniGiftSVG,
} from "@/components/mascot/MascotArtwork";
import { Marquee } from "@/components/ui/marquee";

function TinySparkle({ color, size = 8 }: { color: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <path
        d="M10 0 L12.4 7.6 L20 10 L12.4 12.4 L10 20 L7.6 12.4 L0 10 L7.6 7.6 Z"
        fill={color}
      />
    </svg>
  );
}

const ITEMS = [
  { id: "g1", kind: "gift" as const, delay: 0 },
  { id: "s1", kind: "sparkle" as const, color: "#E8B96B", delay: 0.3 },
  { id: "c1", kind: "choco" as const, delay: 0.5 },
  { id: "s2", kind: "sparkle" as const, color: "#D9A69C", delay: 0.9 },
  { id: "g2", kind: "gift" as const, delay: 0.2 },
  { id: "s3", kind: "sparkle" as const, color: "#FFF5F2", delay: 0.6 },
  { id: "c2", kind: "choco" as const, delay: 0.8 },
  { id: "s4", kind: "sparkle" as const, color: "#E8B96B", delay: 1.1 },
];

/**
 * Slim, seamless festive gift & chocolate parade strip sitting at the very top
 * of the header. Uses the existing GPU-composited Marquee for zero-jank looping
 * across mobile, tablet, and desktop.
 */
export function HeaderGiftStrip() {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-7 w-full items-center overflow-hidden border-b border-[#D9A69C]/25 bg-[#432C2B]"
    >
      {/* Delicate dashed satin ribbon guide */}
      <div
        className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 opacity-30"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, #D9A69C 0px, #D9A69C 8px, transparent 8px, transparent 16px)",
        }}
      />

      <Marquee
        pauseOnHover
        repeat={4}
        className="relative z-[1] w-full p-0 [--duration:28s] [--gap:2.5rem] sm:[--gap:3.5rem]"
      >
        {ITEMS.map((item) => (
          <motion.span
            key={item.id}
            animate={
              item.kind === "sparkle"
                ? { opacity: [0.35, 1, 0.35], scale: [0.75, 1.2, 0.75], rotate: [0, 22, 0] }
                : { y: [0, -2, 0], rotate: [-6, 6, -6] }
            }
            transition={{
              duration: item.kind === "sparkle" ? 2.2 : 2.6,
              delay: item.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="inline-flex shrink-0 items-center"
          >
            {item.kind === "gift" ? (
              <MiniGiftSVG className="w-5 drop-shadow-xs" />
            ) : item.kind === "choco" ? (
              <ChocolateBarSVG className="w-6 drop-shadow-xs" />
            ) : (
              <TinySparkle color={item.color} size={8} />
            )}
          </motion.span>
        ))}
      </Marquee>
    </div>
  );
}

