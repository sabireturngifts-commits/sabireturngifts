import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export type PandaPose =
  | "sit"
  | "stand"
  | "walk"
  | "pull"
  | "dance"
  | "juggle"
  | "wave"
  | "celebrate"
  | "dizzy"
  | "surprised";

interface RiggedPandaProps {
  pose?: PandaPose;
  facing?: "right" | "left" | "front";
  className?: string;
}

// Exact measured pixel centers on mascot-panda.webp (318 × 360)
const LEFT_EYE = { cx: 116, cy: 142, rx: 24, ry: 25 };
const RIGHT_EYE = { cx: 212, cy: 122, rx: 25, ry: 25 };

export function RiggedPanda({
  pose = "sit",
  facing = "front",
  className,
}: RiggedPandaProps) {
  const [blinking, setBlinking] = useState(false);

  // Natural autonomous blinking every 2.2–4.0s (plus occasional quick double-blink!)
  useEffect(() => {
    if (pose === "dizzy" || pose === "pull" || pose === "celebrate") {
      setBlinking(false);
      return;
    }
    let alive = true;
    let timer = 0;

    const scheduleBlink = () => {
      const delay = 2200 + Math.random() * 1800;
      timer = window.setTimeout(() => {
        if (!alive) return;
        setBlinking(true);
        window.setTimeout(() => {
          if (!alive) return;
          setBlinking(false);
          if (Math.random() < 0.3) {
            window.setTimeout(() => {
              if (!alive) return;
              setBlinking(true);
              window.setTimeout(() => {
                if (alive) setBlinking(false);
              }, 115);
            }, 130);
          }
          scheduleBlink();
        }, 145);
      }, delay);
    };

    scheduleBlink();
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [pose]);

  const isWalking = pose === "walk";
  const isPulling = pose === "pull";
  const isDancing = pose === "dance";
  const isJuggling = pose === "juggle";
  const isWaving = pose === "wave";
  const isCelebrating = pose === "celebrate";
  const isDizzy = pose === "dizzy";
  const isSurprised = pose === "surprised";
  const isStanding = pose === "stand" || isWalking || isPulling || isCelebrating || isDancing;

  // Expressive whole-body squash, stretch, stand, and waddle motion on the real plush panda!
  const motionAnimate = isWalking
    ? {
        y: [0, -10, 0, -10, 0],
        rotate: [-8, 8, -8, 8, -8],
        scaleY: [0.95, 1.07, 0.94, 1.07, 0.95],
        scaleX: [1.04, 0.96, 1.04, 0.96, 1.04],
      }
    : isPulling
      ? {
          rotate: [-10, -14, -8, -15, -10],
          scaleY: [0.94, 0.9, 0.95, 0.89, 0.94],
          scaleX: [1.04, 1.08, 1.03, 1.09, 1.04],
        }
      : isCelebrating
        ? {
            y: [0, -12, 0],
            rotate: [-5, 5, -5],
            scaleY: [0.96, 1.06, 0.96],
          }
        : isDancing
          ? {
              rotate: [-6, 6, -6],
              scaleY: [0.98, 1.03, 0.98],
              scaleX: [1.02, 0.98, 1.02],
            }
          : isJuggling
            ? { y: [0, -4, 0], rotate: [-3, 3, -3] }
            : isWaving
              ? { rotate: [-4, 4, -4], y: [0, -3, 0] }
              : isSurprised
                ? { scaleY: [0.92, 1.08, 1], scaleX: [1.06, 0.95, 1] }
                : isDizzy
                  ? { rotate: [-9, 9, -9] }
                  : isStanding
                    ? { scaleY: 1.04, scaleX: 0.97, y: -3 }
                    : { scaleY: [1, 1.02, 1], scaleX: [1, 0.99, 1], y: 0 };

  const motionTransition = isWalking
    ? { duration: 0.46, repeat: Infinity, ease: "easeInOut" as const }
    : isPulling
      ? { duration: 0.52, repeat: Infinity, ease: "easeInOut" as const }
      : isCelebrating
        ? { duration: 0.55, repeat: Infinity, ease: "easeInOut" as const }
        : isDancing
          ? { duration: 0.85, repeat: Infinity, ease: "easeInOut" as const }
          : isDizzy
            ? { duration: 0.72, repeat: Infinity, ease: "easeInOut" as const }
            : isWaving || isJuggling
              ? { duration: 1.15, repeat: Infinity, ease: "easeInOut" as const }
              : isSurprised
                ? { duration: 0.35, ease: "easeOut" as const }
                : { duration: 2.2, repeat: Infinity, ease: "easeInOut" as const };

  const flipX = facing === "left" ? -1 : 1;

  return (
    <div
      className={cn("relative inline-block select-none", className)}
      style={{
        aspectRatio: "318 / 360",
        transform: `scaleX(${flipX})`,
        transition: "transform 160ms ease",
      }}
    >
      <motion.div
        animate={motionAnimate}
        transition={motionTransition}
        style={{ transformOrigin: "50% 92%" }}
        className="relative h-full w-full"
      >
        {/* User's Exact Fluffy Baby Panda Cutout */}
        <img
          src="/images/mascot-panda.webp"
          alt="Sabi Baby Panda"
          loading="eager"
          decoding="sync"
          draggable={false}
          className="block h-full w-full object-contain"
        />

        {/* Pixel-Accurate Eyelid & Expressive Eye Overlay Layer (318 × 360) */}
        <svg
          viewBox="0 0 318 360"
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="furLidGrad" cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#261F1E" />
              <stop offset="72%" stopColor="#1B1615" />
              <stop offset="100%" stopColor="#1B1615" stopOpacity="0" />
            </radialGradient>
            <filter id="lidSoft" x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="2.2" />
            </filter>
          </defs>

          {/* 1. NATURAL BLINKING EYELIDS */}
          {blinking && !isDizzy && !isPulling && !isCelebrating && (
            <>
              <g>
                <ellipse
                  cx={LEFT_EYE.cx}
                  cy={LEFT_EYE.cy}
                  rx={LEFT_EYE.rx + 4}
                  ry={LEFT_EYE.ry + 4}
                  fill="#1E1817"
                  filter="url(#lidSoft)"
                />
                <path
                  d={`M${LEFT_EYE.cx - 17} ${LEFT_EYE.cy + 2} Q${LEFT_EYE.cx} ${LEFT_EYE.cy + 14} ${LEFT_EYE.cx + 17} ${LEFT_EYE.cy - 2}`}
                  stroke="#0C0909"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
              <g>
                <ellipse
                  cx={RIGHT_EYE.cx}
                  cy={RIGHT_EYE.cy}
                  rx={RIGHT_EYE.rx + 4}
                  ry={RIGHT_EYE.ry + 4}
                  fill="#1E1817"
                  filter="url(#lidSoft)"
                />
                <path
                  d={`M${RIGHT_EYE.cx - 18} ${RIGHT_EYE.cy + 2} Q${RIGHT_EYE.cx} ${RIGHT_EYE.cy + 13} ${RIGHT_EYE.cx + 18} ${RIGHT_EYE.cy - 2}`}
                  stroke="#0C0909"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
            </>
          )}

          {/* 2. PULLING EFFORT EYES (> <) */}
          {isPulling && (
            <>
              <ellipse cx={LEFT_EYE.cx} cy={LEFT_EYE.cy} rx={LEFT_EYE.rx + 5} ry={LEFT_EYE.ry + 5} fill="#1C1615" filter="url(#lidSoft)" />
              <ellipse cx={RIGHT_EYE.cx} cy={RIGHT_EYE.cy} rx={RIGHT_EYE.rx + 5} ry={RIGHT_EYE.ry + 5} fill="#1C1615" filter="url(#lidSoft)" />
              <path
                d={`M${LEFT_EYE.cx - 13} ${LEFT_EYE.cy - 9} L${LEFT_EYE.cx + 11} ${LEFT_EYE.cy} L${LEFT_EYE.cx - 11} ${LEFT_EYE.cy + 12}`}
                stroke="#FFF5F2"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              <path
                d={`M${RIGHT_EYE.cx + 13} ${RIGHT_EYE.cy - 11} L${RIGHT_EYE.cx - 11} ${RIGHT_EYE.cy} L${RIGHT_EYE.cx + 12} ${RIGHT_EYE.cy + 10}`}
                stroke="#FFF5F2"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </>
          )}

          {/* 3. HAPPY CELEBRATE EYES (^ ^) */}
          {isCelebrating && (
            <>
              <ellipse cx={LEFT_EYE.cx} cy={LEFT_EYE.cy} rx={LEFT_EYE.rx + 5} ry={LEFT_EYE.ry + 5} fill="#1C1615" filter="url(#lidSoft)" />
              <ellipse cx={RIGHT_EYE.cx} cy={RIGHT_EYE.cy} rx={RIGHT_EYE.rx + 5} ry={RIGHT_EYE.ry + 5} fill="#1C1615" filter="url(#lidSoft)" />
              <path
                d={`M${LEFT_EYE.cx - 16} ${LEFT_EYE.cy + 6} Q${LEFT_EYE.cx - 2} ${LEFT_EYE.cy - 18} ${LEFT_EYE.cx + 16} ${LEFT_EYE.cy + 1}`}
                stroke="#FFF5F2"
                strokeWidth="6.2"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d={`M${RIGHT_EYE.cx - 17} ${RIGHT_EYE.cy + 6} Q${RIGHT_EYE.cx - 1} ${RIGHT_EYE.cy - 18} ${RIGHT_EYE.cx + 17} ${RIGHT_EYE.cy + 1}`}
                stroke="#FFF5F2"
                strokeWidth="6.2"
                strokeLinecap="round"
                fill="none"
              />
            </>
          )}

          {/* 4. DIZZY SPINNING SPIRAL EYES (@ @) */}
          {isDizzy && (
            <>
              <g>
                <circle cx={LEFT_EYE.cx} cy={LEFT_EYE.cy} r="22" fill="#FFFFFF" stroke="#1E1817" strokeWidth="3.5" />
                <motion.g
                  style={{ transformOrigin: `${LEFT_EYE.cx}px ${LEFT_EYE.cy}px` }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.75, repeat: Infinity, ease: "linear" }}
                >
                  <path
                    d={`M${LEFT_EYE.cx} ${LEFT_EYE.cy} m-2 0 a2 2 0 1 0 4 0 a5.5 5.5 0 1 0 -11 0 a10 10 0 1 0 20 0 a14.5 14.5 0 1 0 -29 0`}
                    stroke="#1E1817"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    fill="none"
                  />
                </motion.g>
              </g>
              <g>
                <circle cx={RIGHT_EYE.cx} cy={RIGHT_EYE.cy} r="23" fill="#FFFFFF" stroke="#1E1817" strokeWidth="3.5" />
                <motion.g
                  style={{ transformOrigin: `${RIGHT_EYE.cx}px ${RIGHT_EYE.cy}px` }}
                  animate={{ rotate: -360 }}
                  transition={{ duration: 0.75, repeat: Infinity, ease: "linear" }}
                >
                  <path
                    d={`M${RIGHT_EYE.cx} ${RIGHT_EYE.cy} m-2 0 a2 2 0 1 0 4 0 a5.5 5.5 0 1 0 -11 0 a10 10 0 1 0 20 0 a14.5 14.5 0 1 0 -29 0`}
                    stroke="#1E1817"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    fill="none"
                  />
                </motion.g>
              </g>
            </>
          )}
        </svg>
      </motion.div>
    </div>
  );
}
