import { useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { ChocolateMelt } from "@/components/ChocolateMelt";
import { usePanda } from "@/components/mascot/PandaMascot";
import { cn } from "@/lib/utils";

interface PandaRopeButtonProps {
  label: string;
  onClick: () => void;
  className?: string;
}

export function PandaRopeButton({
  label,
  onClick,
  className,
}: PandaRopeButtonProps) {
  const { pullRopeAt } = usePanda();
  const btnRef = useRef<HTMLButtonElement>(null);
  const [pulling, setPulling] = useState(false);

  const handlePress = () => {
    if (pulling) return;
    setPulling(true);
    pullRopeAt(btnRef.current, () => {
      setPulling(false);
      onClick();
    });
  };

  return (
    <div className="flex flex-col items-center">
      <motion.button
        ref={btnRef}
        data-panda-rope="true"
        type="button"
        onClick={handlePress}
        animate={pulling ? { y: [0, 5, -2, 0], scale: [1, 0.97, 1.03, 1] } : { y: 0, scale: 1 }}
        transition={{ duration: 0.45 }}
        className={cn(
          "relative inline-flex cursor-pointer items-center gap-2 overflow-visible rounded-sm border border-[#593C3B] bg-transparent px-7 pt-3.5 pb-2.5 text-xs font-semibold tracking-wider text-[#593C3B] uppercase transition-colors hover:bg-[#593C3B] hover:text-[#FFF5F2]",
          className
        )}
      >
        <ChocolateMelt
          drips={4}
          length={8}
          barHeight={6}
          cornerRadius={4}
          fallingDrops={false}
        />
        <span className="relative z-[3]">{label}</span>
        <ArrowRight className="relative z-[3] size-3.5" />
      </motion.button>

      {/* Cute braided tug-rope hanging underneath for the panda to pull! */}
      <motion.div
        aria-hidden="true"
        animate={pulling ? { scaleY: [1, 1.55, 0.9, 1] } : { scaleY: 1 }}
        transition={{ duration: 0.45 }}
        style={{ originY: 0 }}
        className="pointer-events-none flex flex-col items-center"
      >
        <div
          className="h-6 w-[5px] rounded-b-sm"
          style={{
            backgroundImage:
              "repeating-linear-gradient(-45deg, #B5875A 0px, #B5875A 3px, #8E6239 3px, #8E6239 6px)",
          }}
        />
        <span className="size-2.5 rounded-full border border-[#6E4926] bg-[#C99B6D] shadow-xs" />
      </motion.div>
    </div>
  );
}
