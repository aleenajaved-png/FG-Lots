import { BackIcon, CloseIcon } from '@/components/icons';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { LotDetail } from './LotDetail';

/** `locked` keeps the dialog open underneath the interest form. */
export function LotDetailDialog({
  lot,
  locked,
  leadsByZoom,
  onNearbyLotClick,
  onClose,
  onSubmitInterest,
}) {
  if (!lot) return null;

  const close = () => {
    if (!locked) onClose();
  };
  const preventWhenLocked = (event) => {
    if (locked) event.preventDefault();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent
        hideClose
        className="max-w-[85rem] flex flex-col py-4 rounded-xsm border-1 border-gray-300 shadow-xl bg-white xsm:max-h-[100vh] xsm:p-4 xsm:pb-6"
        onClick={(event) => event.stopPropagation()}
        onPointerDownOutside={preventWhenLocked}
        onInteractOutside={preventWhenLocked}
        onFocusOutside={preventWhenLocked}
        onEscapeKeyDown={preventWhenLocked}
      >
        <DialogHeader className="text-left justify-start mb-0">
          <DialogTitle>
            <div className="flex flex-row items-center justify-between sm:gap-2 border-b-2 border-gray-50 pb-3">
              <div
                className="flex items-center text-gray-400 signal-text-xs gap-2 cursor-pointer"
                onClick={close}
              >
                <BackIcon />
                <span> Back </span>
              </div>
              <div className="flex items-center gap-4">
                <CloseIcon className="ml-4 cursor-pointer" onClick={close} />
              </div>
            </div>
          </DialogTitle>
        </DialogHeader>
        <LotDetail
          lot={lot}
          leadsByZoom={leadsByZoom}
          onNearbyLotClick={onNearbyLotClick}
          onSubmitInterest={() => onSubmitInterest(lot)}
        />
      </DialogContent>
    </Dialog>
  );
}
