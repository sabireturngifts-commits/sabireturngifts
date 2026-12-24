import { cn } from "@/lib/utils";

export function GiftBoxBaseSVG({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 90"
      fill="none"
      className={cn("select-none", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="gbBodyGrad" x1="0" y1="0" x2="120" y2="90" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E14D5C" />
          <stop offset="55%" stopColor="#C83446" />
          <stop offset="100%" stopColor="#9E2233" />
        </linearGradient>
        <linearGradient id="gbRibbonGrad" x1="48" y1="0" x2="72" y2="90" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE173" />
          <stop offset="50%" stopColor="#F4B936" />
          <stop offset="100%" stopColor="#D69214" />
        </linearGradient>
      </defs>
      <rect x="8" y="4" width="104" height="80" rx="8" fill="url(#gbBodyGrad)" stroke="#6B1622" strokeWidth="3" />
      <rect x="16" y="12" width="10" height="62" rx="4" fill="#FFFFFF" fillOpacity="0.22" />
      <rect x="49" y="4" width="22" height="80" fill="url(#gbRibbonGrad)" stroke="#8F5D0A" strokeWidth="1.5" />
      <rect x="8" y="34" width="104" height="16" fill="url(#gbRibbonGrad)" fillOpacity="0.92" />
      <rect x="49" y="4" width="22" height="80" fill="url(#gbRibbonGrad)" />
      <line x1="49" y1="4" x2="49" y2="84" stroke="#8F5D0A" strokeWidth="1.5" />
      <line x1="71" y1="4" x2="71" y2="84" stroke="#8F5D0A" strokeWidth="1.5" />
    </svg>
  );
}

export function GiftBoxLidSVG({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 132 62"
      fill="none"
      className={cn("select-none", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="gbLidGrad" x1="0" y1="28" x2="132" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EE5A68" />
          <stop offset="100%" stopColor="#B82B3D" />
        </linearGradient>
        <linearGradient id="gbBowGrad" x1="20" y1="2" x2="112" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0A8" />
          <stop offset="50%" stopColor="#F5BD38" />
          <stop offset="100%" stopColor="#CF8A12" />
        </linearGradient>
      </defs>
      {/* Left & Right Bow Loops */}
      <path
        d="M66 32 C48 2, 18 8, 28 28 C34 36, 52 36, 66 32 Z"
        fill="url(#gbBowGrad)"
        stroke="#8F5D0A"
        strokeWidth="2.5"
      />
      <path
        d="M66 32 C84 2, 114 8, 104 28 C98 36, 80 36, 66 32 Z"
        fill="url(#gbBowGrad)"
        stroke="#8F5D0A"
        strokeWidth="2.5"
      />
      <path d="M60 32 C50 40, 44 46, 38 50" stroke="#D69214" strokeWidth="4" strokeLinecap="round" />
      <path d="M72 32 C82 40, 88 46, 94 50" stroke="#D69214" strokeWidth="4" strokeLinecap="round" />
      {/* Bow Knot */}
      <rect x="57" y="21" width="18" height="16" rx="6" fill="url(#gbBowGrad)" stroke="#8F5D0A" strokeWidth="2.2" />
      {/* Lid Bar */}
      <rect x="4" y="34" width="124" height="24" rx="6" fill="url(#gbLidGrad)" stroke="#6B1622" strokeWidth="3" />
      <rect x="55" y="34" width="22" height="24" fill="url(#gbBowGrad)" stroke="#8F5D0A" strokeWidth="1.5" />
      <rect x="14" y="39" width="28" height="5" rx="2.5" fill="#FFFFFF" fillOpacity="0.28" />
    </svg>
  );
}

export function ChocolateBarSVG({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 56"
      fill="none"
      className={cn("select-none", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="chocoGrad" x1="6" y1="10" x2="54" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7A4C3C" />
          <stop offset="100%" stopColor="#46281F" />
        </linearGradient>
        <linearGradient id="foilGrad" x1="28" y1="8" x2="76" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE99A" />
          <stop offset="45%" stopColor="#F2B834" />
          <stop offset="100%" stopColor="#C98714" />
        </linearGradient>
      </defs>
      {/* Milk Chocolate Squares */}
      <rect x="6" y="10" width="46" height="36" rx="4" fill="url(#chocoGrad)" stroke="#2F1A14" strokeWidth="2.2" />
      <rect x="11" y="15" width="11" height="11" rx="2" fill="#8C5947" />
      <rect x="25" y="15" width="11" height="11" rx="2" fill="#8C5947" />
      <rect x="11" y="29" width="11" height="11" rx="2" fill="#633A2E" />
      <rect x="25" y="29" width="11" height="11" rx="2" fill="#633A2E" />
      {/* Gold Foil Wrapper */}
      <path
        d="M36 8 L74 8 C76 8 77 10 77 12 L77 44 C77 46 76 48 74 48 L36 48 L32 42 L39 36 L31 28 L39 20 L32 14 Z"
        fill="url(#foilGrad)"
        stroke="#8F5D0A"
        strokeWidth="2"
      />
      {/* Blush Paper Band */}
      <rect x="44" y="8" width="24" height="40" fill="#FFF0EC" stroke="#D9A69C" strokeWidth="1.5" />
      <rect x="49" y="19" width="14" height="4" rx="2" fill="#593C3B" />
      <rect x="51" y="27" width="10" height="3" rx="1.5" fill="#D9A69C" />
    </svg>
  );
}

export function MiniGiftSVG({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={cn("select-none", className)}
      aria-hidden="true"
    >
      <path d="M24 14 C17 4, 9 7, 13 13 C15 16, 20 15, 24 14 Z" fill="#F4B936" stroke="#8F5D0A" strokeWidth="1.5" />
      <path d="M24 14 C31 4, 39 7, 35 13 C33 16, 28 15, 24 14 Z" fill="#F4B936" stroke="#8F5D0A" strokeWidth="1.5" />
      <rect x="6" y="16" width="36" height="26" rx="4" fill="#D84A5A" stroke="#6B1622" strokeWidth="1.8" />
      <rect x="4" y="13" width="40" height="8" rx="3" fill="#EC6372" stroke="#6B1622" strokeWidth="1.8" />
      <rect x="20" y="13" width="8" height="29" fill="#F6C344" stroke="#8F5D0A" strokeWidth="1.2" />
    </svg>
  );
}

export function DizzyStarSVG({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="#F6C344"
      stroke="#9C650A"
      strokeWidth="1.5"
      className={cn("select-none", className)}
      aria-hidden="true"
    >
      <path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.27 5.82 22 7 14.14l-5-4.87 7.1-1.01L12 2z" />
    </svg>
  );
}
