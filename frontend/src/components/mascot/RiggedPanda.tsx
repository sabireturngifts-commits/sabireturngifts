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

export function RiggedPanda({
  pose = "sit",
  facing = "front",
  className,
}: RiggedPandaProps) {
  const [blinking, setBlinking] = useState(false);

  // Natural autonomous eye blinking every 2.6–4.4s (plus occasional quick double-blink!)
  useEffect(() => {
    if (pose === "dizzy" || pose === "pull" || pose === "celebrate") return;
    let alive = true;
    let timer = 0;

    const scheduleBlink = () => {
      const delay = 2400 + Math.random() * 2000;
      timer = window.setTimeout(() => {
        if (!alive) return;
        setBlinking(true);
        window.setTimeout(() => {
          if (!alive) return;
          setBlinking(false);
          // Occasional cute quick double blink
          if (Math.random() < 0.28) {
            window.setTimeout(() => {
              if (!alive) return;
              setBlinking(true);
              window.setTimeout(() => {
                if (alive) setBlinking(false);
              }, 120);
            }, 140);
          }
          scheduleBlink();
        }, 140);
      }, delay);
    };

    scheduleBlink();
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [pose]);

  const isStanding = pose !== "sit";
  const isWalking = pose === "walk";
  const isPulling = pose === "pull";
  const isDancing = pose === "dance";
  const isJuggling = pose === "juggle";
  const isWaving = pose === "wave";
  const isCelebrating = pose === "celebrate";
  const isDizzy = pose === "dizzy";
  const isSurprised = pose === "surprised";

  // Arm swing / pose angles
  const leftArmAnim = isWalking
    ? { rotate: [26, -30, 26] }
    : isPulling
      ? { rotate: -68 }
      : isCelebrating
        ? { rotate: [-135, -155, -135] }
        : isDancing
          ? { rotate: [-110, -45, -110] }
          : isJuggling
            ? { rotate: [-75, -130, -75] }
            : isDizzy
              ? { rotate: [-35, 18, -35] }
              : isSurprised
                ? { rotate: -95 }
                : isStanding
                  ? { rotate: -14 }
                  : { rotate: 16 };

  const rightArmAnim = isWalking
    ? { rotate: [-26, 30, -26] }
    : isPulling
      ? { rotate: 68 }
      : isCelebrating
        ? { rotate: [135, 155, 135] }
        : isDancing
          ? { rotate: [45, 110, 45] }
          : isJuggling
            ? { rotate: [130, 75, 130] }
            : isWaving
              ? { rotate: [115, 158, 115] }
              : isDizzy
                ? { rotate: [35, -18, 35] }
                : isSurprised
                  ? { rotate: 95 }
                  : isStanding
                    ? { rotate: 14 }
                    : { rotate: -16 };

  // Leg stride angles
  const leftLegAnim = isWalking
    ? { rotate: [-24, 24, -24], y: [0, -6, 0] }
    : isPulling
      ? { rotate: 22, x: -5, y: 2 }
      : isDancing
        ? { rotate: [-8, 8, -8], y: [0, -3, 0] }
        : isCelebrating
          ? { rotate: [-12, 12, -12], y: 0 }
          : isStanding
            ? { rotate: 0, y: 2 }
            : { rotate: 52, x: -6, y: -6 };

  const rightLegAnim = isWalking
    ? { rotate: [24, -24, 24], y: [-6, 0, -6] }
    : isPulling
      ? { rotate: -22, x: 5, y: 2 }
      : isDancing
        ? { rotate: [8, -8, 8], y: [-3, 0, -3] }
        : isCelebrating
          ? { rotate: [12, -12, 12], y: 0 }
          : isStanding
            ? { rotate: 0, y: 2 }
            : { rotate: -52, x: 6, y: -6 };

  // Gentle head tilt / bob
  const headAnim = isDizzy
    ? { rotate: [-12, 12, -12], y: [0, 2, 0] }
    : isWalking
      ? { rotate: [-5, 5, -5], y: [0, -3, 0] }
      : isPulling
        ? { rotate: -8, y: 2 }
        : isDancing
          ? { rotate: [-9, 9, -9], y: [0, -3, 0] }
          : isCelebrating
            ? { rotate: [-5, 5, -5], y: [0, -4, 0] }
            : isWaving
              ? { rotate: [0, 6, 0], y: [0, -2, 0] }
              : isSurprised
                ? { y: -4, rotate: 0 }
                : { rotate: 0, y: [0, -1.5, 0] };

  const fastLoop = { duration: 0.44, repeat: Infinity, ease: "easeInOut" as const };
  const medLoop = { duration: 0.85, repeat: Infinity, ease: "easeInOut" as const };
  const slowLoop = { duration: 2.2, repeat: Infinity, ease: "easeInOut" as const };
  const limbTransition = isWalking
    ? fastLoop
    : isDancing || isJuggling || isWaving || isCelebrating
      ? medLoop
      : isDizzy
        ? { duration: 0.7, repeat: Infinity, ease: "easeInOut" as const }
        : { type: "spring" as const, stiffness: 260, damping: 20 };

  const flipX = facing === "left" ? -1 : 1;

  return (
    <svg
      viewBox="0 0 140 164"
      fill="none"
      className={cn("select-none overflow-visible", className)}
      style={{
        transform: `scaleX(${flipX})`,
        transition: "transform 160ms ease",
      }}
      role="img"
      aria-label="Animated baby panda mascot"
    >
      <defs>
        <radialGradient id="pdFurLight" cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="82%" stopColor="#FAF4F0" />
          <stop offset="100%" stopColor="#ECE1DB" />
        </radialGradient>
        <radialGradient id="pdDarkFur" cx="40%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#3B3534" />
          <stop offset="100%" stopColor="#1B1717" />
        </radialGradient>
        <radialGradient id="pdBlush" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F58D9F" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#F58D9F" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft Contact Shadow */}
      <ellipse
        cx="70"
        cy="155"
        rx={isWalking ? 34 : 40}
        ry="6.5"
        fill="#593C3B"
        fillOpacity="0.14"
      />

      {/* WHOLE BODY OFFSET (drops slightly when sitting, lifts when standing!) */}
      <motion.g
        animate={{ y: isStanding ? 0 : 12 }}
        transition={{ type: "spring", stiffness: 280, damping: 22 }}
      >
        {/* === LEFT LEG === */}
        <motion.g
          style={{ transformOrigin: "53px 124px" }}
          animate={leftLegAnim}
          transition={limbTransition}
        >
          <ellipse cx="52" cy="136" rx="14" ry="18" fill="url(#pdDarkFur)" />
          {/* Cute Pink Paw Pad */}
          <ellipse cx="52" cy="144" rx="7.5" ry="6" fill="#F29CB0" />
          <circle cx="46" cy="136" r="2.2" fill="#F29CB0" />
          <circle cx="52" cy="134" r="2.3" fill="#F29CB0" />
          <circle cx="58" cy="136" r="2.2" fill="#F29CB0" />
        </motion.g>

        {/* === RIGHT LEG === */}
        <motion.g
          style={{ transformOrigin: "87px 124px" }}
          animate={rightLegAnim}
          transition={limbTransition}
        >
          <ellipse cx="88" cy="136" rx="14" ry="18" fill="url(#pdDarkFur)" />
          <ellipse cx="88" cy="144" rx="7.5" ry="6" fill="#F29CB0" />
          <circle cx="82" cy="136" r="2.2" fill="#F29CB0" />
          <circle cx="88" cy="134" r="2.3" fill="#F29CB0" />
          <circle cx="94" cy="136" r="2.2" fill="#F29CB0" />
        </motion.g>

        {/* === TORSO & CHUBBY TUMMY === */}
        <g>
          {/* Dark shoulder band */}
          <ellipse cx="70" cy="108" rx="34" ry="26" fill="url(#pdDarkFur)" />
          {/* Cream soft belly */}
          <ellipse cx="70" cy="116" rx="25" ry="22" fill="url(#pdFurLight)" />
        </g>

        {/* === LEFT ARM === */}
        <motion.g
          style={{ transformOrigin: "40px 99px" }}
          animate={leftArmAnim}
          transition={limbTransition}
        >
          <ellipse cx="33" cy="112" rx="11" ry="19" transform="rotate(14 33 112)" fill="url(#pdDarkFur)" />
          <circle cx="29" cy="126" r="5" fill="#F29CB0" fillOpacity="0.88" />
        </motion.g>

        {/* === RIGHT ARM === */}
        <motion.g
          style={{ transformOrigin: "100px 99px" }}
          animate={rightArmAnim}
          transition={limbTransition}
        >
          <ellipse cx="107" cy="112" rx="11" ry="19" transform="rotate(-14 107 112)" fill="url(#pdDarkFur)" />
          <circle cx="111" cy="126" r="5" fill="#F29CB0" fillOpacity="0.88" />
        </motion.g>

        {/* === HEAD GROUP (With Ears, Blinking Eyes, Blush, Smile!) === */}
        <motion.g
          style={{ transformOrigin: "70px 84px" }}
          animate={headAnim}
          transition={
            isWalking
              ? fastLoop
              : isDancing || isCelebrating || isWaving
                ? medLoop
                : isDizzy
                  ? { duration: 0.7, repeat: Infinity, ease: "easeInOut" }
                  : slowLoop
          }
        >
          {/* Left Fluffy Ear */}
          <motion.g
            style={{ transformOrigin: "36px 34px" }}
            animate={isWalking || isDancing ? { rotate: [-6, 6, -6] } : { rotate: 0 }}
            transition={medLoop}
          >
            <circle cx="31" cy="27" r="18" fill="url(#pdDarkFur)" />
            <circle cx="31" cy="28" r="8" fill="#F29CB0" fillOpacity="0.35" />
          </motion.g>

          {/* Right Fluffy Ear */}
          <motion.g
            style={{ transformOrigin: "104px 34px" }}
            animate={isWalking || isDancing ? { rotate: [6, -6, 6] } : { rotate: 0 }}
            transition={medLoop}
          >
            <circle cx="109" cy="27" r="18" fill="url(#pdDarkFur)" />
            <circle cx="109" cy="28" r="8" fill="#F29CB0" fillOpacity="0.35" />
          </motion.g>

          {/* Head Fluffy Crown Tuft */}
          <path d="M62 18 Q68 8 72 17 Q77 9 80 19" stroke="#E5DAD3" strokeWidth="2.5" strokeLinecap="round" fill="none" />

          {/* Main Cream Head */}
          <ellipse
            cx="70"
            cy="58"
            rx="46"
            ry="39"
            fill="url(#pdFurLight)"
            stroke="#DFD2CA"
            strokeWidth="1.5"
          />

          {/* Soft Pink Rosy Cheeks */}
          <ellipse cx="36" cy="70" rx="13" ry="8.5" fill="url(#pdBlush)" />
          <ellipse cx="104" cy="70" rx="13" ry="8.5" fill="url(#pdBlush)" />

          {/* Eyebrows */}
          <path
            d={isPulling ? "M40 38 L52 43" : "M42 40 Q48 35 54 38"}
            stroke="#2D2625"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d={isPulling ? "M100 38 L88 43" : "M86 38 Q92 35 98 40"}
            stroke="#2D2625"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
          />

          {/* Dark Eye Patches */}
          <ellipse cx="49" cy="56" rx="14.5" ry="12.5" transform="rotate(-14 49 56)" fill="url(#pdDarkFur)" />
          <ellipse cx="91" cy="56" rx="14.5" ry="12.5" transform="rotate(14 91 56)" fill="url(#pdDarkFur)" />

          {/* === EXPRESSIVE ANIMATED EYES === */}
          {isDizzy ? (
            /* Spinning Spiral Dizzy Eyes */
            <>
              <motion.g
                style={{ transformOrigin: "50px 55px" }}
                animate={{ rotate: 360 }}
                transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
              >
                <circle cx="50" cy="55" r="7.5" fill="#FFFFFF" />
                <path
                  d="M50 55 m-1 0 a1 1 0 1 0 2 0 a2.5 2.5 0 1 0 -5 0 a4.5 4.5 0 1 0 9 0"
                  stroke="#1B1717"
                  strokeWidth="1.8"
                  fill="none"
                  strokeLinecap="round"
                />
              </motion.g>
              <motion.g
                style={{ transformOrigin: "90px 55px" }}
                animate={{ rotate: -360 }}
                transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
              >
                <circle cx="90" cy="55" r="7.5" fill="#FFFFFF" />
                <path
                  d="M90 55 m-1 0 a1 1 0 1 0 2 0 a2.5 2.5 0 1 0 -5 0 a4.5 4.5 0 1 0 9 0"
                  stroke="#1B1717"
                  strokeWidth="1.8"
                  fill="none"
                  strokeLinecap="round"
                />
              </motion.g>
            </>
          ) : isPulling ? (
            /* Determined Squeezed Eyes > < */
            <>
              <path d="M44 51 L54 55 L44 59" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M96 51 L86 55 L96 59" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </>
          ) : isCelebrating ? (
            /* Happy Smiling Arcs ^ ^ */
            <>
              <path d="M42 58 Q50 48 58 58" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" fill="none" />
              <path d="M82 58 Q90 48 98 58" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" fill="none" />
            </>
          ) : (
            /* Glossy Big Eyes With Real Blinking Eyelid Animation! */
            <>
              <motion.g
                style={{ transformOrigin: "50px 55px" }}
                animate={{ scaleY: blinking ? 0.08 : isSurprised ? 1.16 : 1 }}
                transition={{ duration: 0.09, ease: "easeInOut" }}
              >
                <circle cx="50" cy="55" r="8.2" fill="#FFFFFF" />
                <circle cx={isSurprised ? 50 : 51} cy="55.5" r={isSurprised ? 5.8 : 6.4} fill="#191312" />
                <circle cx="48.5" cy="52.5" r="2.7" fill="#FFFFFF" />
                <circle cx="53.5" cy="58" r="1.2" fill="#FFFFFF" />
              </motion.g>
              <motion.g
                style={{ transformOrigin: "90px 55px" }}
                animate={{ scaleY: blinking ? 0.08 : isSurprised ? 1.16 : 1 }}
                transition={{ duration: 0.09, ease: "easeInOut" }}
              >
                <circle cx="90" cy="55" r="8.2" fill="#FFFFFF" />
                <circle cx={isSurprised ? 90 : 89} cy="55.5" r={isSurprised ? 5.8 : 6.4} fill="#191312" />
                <circle cx="87.5" cy="52.5" r="2.7" fill="#FFFFFF" />
                <circle cx="92.5" cy="58" r="1.2" fill="#FFFFFF" />
              </motion.g>
            </>
          )}

          {/* Cute Little Black Button Nose */}
          <ellipse cx="70" cy="67" rx="5.5" ry="3.8" fill="#1F1919" />
          <ellipse cx="68.5" cy="65.7" rx="1.6" ry="0.9" fill="#FFFFFF" fillOpacity="0.55" />

          {/* Expressive Mouth */}
          {isDizzy || isSurprised ? (
            <ellipse cx="70" cy="77" rx="5" ry="6" fill="#7D2936" stroke="#2A1D1B" strokeWidth="1.6" />
          ) : isPulling ? (
            <path d="M62 76 Q70 72 78 76" stroke="#2A1D1B" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          ) : (
            <g>
              <path
                d="M61 73 Q70 86 79 73 Z"
                fill="#8A2D3B"
                stroke="#2A1D1B"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path d="M65 78 Q70 83 75 78 Q70 76 65 78 Z" fill="#F28599" />
            </g>
          )}
        </motion.g>
      </motion.g>
    </svg>
  );
}
