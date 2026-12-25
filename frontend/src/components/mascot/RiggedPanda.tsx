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

// Exact measured pixel centers on mascot-sabi.webp (340 × 353)
const LEFT_EYE = { cx: 133, cy: 95, rx: 11, ry: 12 };
const RIGHT_EYE = { cx: 210, cy: 95, rx: 11, ry: 12 };
const SKIN_LID = "#f9d6b6";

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

  // Gentle forward lean toward travel direction WITHOUT mirroring the embroidered SR logo!
  const leanDeg = facing === "left" ? -5 : facing === "right" ? 5 : 0;

  const motionAnimate = isWalking
    ? {
        y: [0, -10, 0, -10, 0],
        rotate: [leanDeg - 7, leanDeg + 7, leanDeg - 7, leanDeg + 7, leanDeg - 7],
        scaleY: [0.95, 1.06, 0.94, 1.06, 0.95],
        scaleX: [1.03, 0.97, 1.04, 0.97, 1.03],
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
                    ? { scaleY: 1.03, scaleX: 0.98, y: -2 }
                    : { scaleY: [1, 1.02, 1], scaleX: [1, 0.99, 1], y: 0 };

  const motionTransition = isWalking
    ? { duration: 0.44, repeat: Infinity, ease: "easeInOut" as const }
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

  return (
    <div
      className={cn("relative inline-block select-none", className)}
      style={{ aspectRatio: "340 / 353" }}
    >
      <motion.div
        animate={motionAnimate}
        transition={motionTransition}
        style={{ transformOrigin: "50% 94%" }}
        className="relative h-full w-full"
      >
        {/* Custom Sabi Return Gifts Plushie Mascot (keeps SR logo readable!) */}
        <img
          src="/images/mascot-sabi.webp"
          alt="Sabi Return Gifts Mascot"
          loading="eager"
          decoding="sync"
          draggable={false}
          className="block h-full w-full object-contain"
        />

        {/* Pixel-Accurate Eyelid & Expressive Eye Overlay Layer (340 × 353) */}
        <svg
          viewBox="0 0 340 353"
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <filter id="sabiLidSoft" x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="1.6" />
            </filter>
          </defs>

          {/* 1. NATURAL BLINKING EYELIDS */}
          {blinking && !isDizzy && !isPulling && !isCelebrating && (
            <>
              <g>
                <ellipse
                  cx={LEFT_EYE.cx}
                  cy={LEFT_EYE.cy}
                  rx={LEFT_EYE.rx + 2}
                  ry={LEFT_EYE.ry + 2}
                  fill={SKIN_LID}
                  filter="url(#sabiLidSoft)"
                />
                <path
                  d={`M${LEFT_EYE.cx - 10} ${LEFT_EYE.cy + 1} Q${LEFT_EYE.cx} ${LEFT_EYE.cy + 7} ${LEFT_EYE.cx + 10} ${LEFT_EYE.cy - 1}`}
                  stroke="#2B1A12"
                  strokeWidth="3.4"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
              <g>
                <ellipse
                  cx={RIGHT_EYE.cx}
                  cy={RIGHT_EYE.cy}
                  rx={RIGHT_EYE.rx + 2}
                  ry={RIGHT_EYE.ry + 2}
                  fill={SKIN_LID}
                  filter="url(#sabiLidSoft)"
                />
                <path
                  d={`M${RIGHT_EYE.cx - 10} ${RIGHT_EYE.cy - 1} Q${RIGHT_EYE.cx} ${RIGHT_EYE.cy + 7} ${RIGHT_EYE.cx + 10} ${RIGHT_EYE.cy + 1}`}
                  stroke="#2B1A12"
                  strokeWidth="3.4"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
            </>
          )}

          {/* 2. PULLING EFFORT EYES (> <) */}
          {isPulling && (
            <>
              <ellipse cx={LEFT_EYE.cx} cy={LEFT_EYE.cy} rx={LEFT_EYE.rx + 3} ry={LEFT_EYE.ry + 3} fill={SKIN_LID} filter="url(#sabiLidSoft)" />
              <ellipse cx={RIGHT_EYE.cx} cy={RIGHT_EYE.cy} rx={RIGHT_EYE.rx + 3} ry={RIGHT_EYE.ry + 3} fill={SKIN_LID} filter="url(#sabiLidSoft)" />
              <path
                d={`M${LEFT_EYE.cx - 8} ${LEFT_EYE.cy - 6} L${LEFT_EYE.cx + 7} ${LEFT_EYE.cy} L${LEFT_EYE.cx - 8} ${LEFT_EYE.cy + 6}`}
                stroke="#2B1A12"
                strokeWidth="3.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              <path
                d={`M${RIGHT_EYE.cx + 8} ${RIGHT_EYE.cy - 6} L${RIGHT_EYE.cx - 7} ${RIGHT_EYE.cy} L${RIGHT_EYE.cx + 8} ${RIGHT_EYE.cy + 6}`}
                stroke="#2B1A12"
                strokeWidth="3.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </>
          )}

          {/* 3. HAPPY CELEBRATE EYES (^ ^) */}
          {isCelebrating && (
            <>
              <ellipse cx={LEFT_EYE.cx} cy={LEFT_EYE.cy} rx={LEFT_EYE.rx + 3} ry={LEFT_EYE.ry + 3} fill={SKIN_LID} filter="url(#sabiLidSoft)" />
              <ellipse cx={RIGHT_EYE.cx} cy={RIGHT_EYE.cy} rx={RIGHT_EYE.rx + 3} ry={RIGHT_EYE.ry + 3} fill={SKIN_LID} filter="url(#sabiLidSoft)" />
              <path
                d={`M${LEFT_EYE.cx - 10} ${LEFT_EYE.cy + 4} Q${LEFT_EYE.cx} ${LEFT_EYE.cy - 10} ${LEFT_EYE.cx + 10} ${LEFT_EYE.cy + 4}`}
                stroke="#2B1A12"
                strokeWidth="3.8"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d={`M${RIGHT_EYE.cx - 10} ${RIGHT_EYE.cy + 4} Q${RIGHT_EYE.cx} ${RIGHT_EYE.cy - 10} ${RIGHT_EYE.cx + 10} ${RIGHT_EYE.cy + 4}`}
                stroke="#2B1A12"
                strokeWidth="3.8"
                strokeLinecap="round"
                fill="none"
              />
            </>
          )}

          {/* 4. DIZZY SPINNING SPIRAL EYES (@ @) */}
          {isDizzy && (
            <>
              <g>
                <circle cx={LEFT_EYE.cx} cy={LEFT_EYE.cy} r="13" fill="#FFFFFF" stroke="#2B1A12" strokeWidth="2.4" />
                <motion.g
                  style={{ transformOrigin: `${LEFT_EYE.cx}px ${LEFT_EYE.cy}px` }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.75, repeat: Infinity, ease: "linear" }}
                >
                  <path
                    d={`M${LEFT_EYE.cx} ${LEFT_EYE.cy} m-1.5 0 a1.5 1.5 0 1 0 3 0 a3.8 3.8 0 1 0 -7.6 0 a7 7 0 1 0 14 0 a9.6 9.6 0 1 0 -19.2 0`}
                    stroke="#2B1A12"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    fill="none"
                  />
                </motion.g>
              </g>
              <g>
                <circle cx={RIGHT_EYE.cx} cy={RIGHT_EYE.cy} r="13" fill="#FFFFFF" stroke="#2B1A12" strokeWidth="2.4" />
                <motion.g
                  style={{ transformOrigin: `${RIGHT_EYE.cx}px ${RIGHT_EYE.cy}px` }}
                  animate={{ rotate: -360 }}
                  transition={{ duration: 0.75, repeat: Infinity, ease: "linear" }}
                >
                  <path
                    d={`M${RIGHT_EYE.cx} ${RIGHT_EYE.cy} m-1.5 0 a1.5 1.5 0 1 0 3 0 a3.8 3.8 0 1 0 -7.6 0 a7 7 0 1 0 14 0 a9.6 9.6 0 1 0 -19.2 0`}
                    stroke="#2B1A12"
                    strokeWidth="2.2"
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
