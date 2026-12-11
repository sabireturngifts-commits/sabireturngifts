import type { ComboPreset, CustomerUser } from "@/types/catalog";
import { ComboBuilderStudio } from "@/components/ComboBuilderStudio";
import { Dialog, DialogContent } from "@/components/ui/dialog";

interface ComboBuilderModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  comboPresets: ComboPreset[];
  customer: CustomerUser | null;
  onRequireAuth?: (reason: string, pendingAction: () => void) => boolean;
}

export function ComboBuilderModal({
  open,
  onOpenChange,
  comboPresets,
  customer,
  onRequireAuth,
}: ComboBuilderModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-5xl overflow-y-auto p-4 sm:p-6">
        <ComboBuilderStudio
          comboPresets={comboPresets}
          customer={customer}
          active={open}
          isDialog
          onRequireAuth={
            onRequireAuth
              ? (reason, afterLogin) => {
                  onOpenChange(false);
                  return onRequireAuth(reason, () => {
                    onOpenChange(true);
                    afterLogin();
                  });
                }
              : undefined
          }
          onSubmitted={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
