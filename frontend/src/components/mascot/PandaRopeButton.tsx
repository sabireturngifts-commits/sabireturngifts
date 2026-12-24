import { useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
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
    <div className="mb-14 flex justify-center">
      <button
        ref={btnRef}
        data-panda-rope="true"
        data-no-panda=""
        type="button"
        disabled={pulling}
        onClick={handlePress}
        className={cn(
          "relative inline-flex cursor-pointer items-center gap-2 rounded-sm border border-[#593C3B] bg-transparent px-7 py-2.5 text-xs font-semibold tracking-wider text-[#593C3B] uppercase transition-colors hover:bg-[#593C3B] hover:text-[#FFF5F2] disabled:opacity-75",
          className
        )}
      >
        <span>{label}</span>
        <ArrowRight className="size-3.5" />
        {/* Exact braided rope hanging beneath the View More button */}
        <span className="pr" aria-hidden="true" />
      </button>
    </div>
  );
}
