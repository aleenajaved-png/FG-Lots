import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { site } from '@/lib/site';

const STEPS = [1, 2, 3];

export function HowItWorksDialog({ onClose, onAcknowledge }) {
  const t = useTranslations();
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent
        className="max-w-[875px] gap-5 rounded-xsm border-1 border-gray-300 shadow-xl bg-white md:max-h-[90vh] md:overflow-auto xsm:max-h-[100vh] xsm:p-4 xsm:pb-6 p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <DialogHeader className="gap-2 text-left mb-0">
          <DialogTitle>
            <div className="text-primary-900 heading-M">
              {t('customer.franchiseSteps.heading')}
            </div>
          </DialogTitle>
          <span className="signal-text-s text-gray-500">
            {t('customer.franchiseSteps.description', { tenantName: site.name })}
          </span>
        </DialogHeader>
        <div className="flex sm:flex-col flex-row items-start w-full justify-between gap-x-2 px-2">
          {STEPS.map((step) => (
            <div
              key={step}
              className={`flex flex-col ${
                step === STEPS.length ? '' : 'border-r'
              } border-gray-50 py-6 px-8 h-full sm:max-w-full max-w-[250px]`}
            >
              <h3 className="text-primary-900 signal-text-l pb-4">Step {step}</h3>
              <h4 className="text-gray-900 heading-h5 pb-3">{t(`customer.card.title-${step}`)}</h4>
              <p className="text-gray-600 signal-text-s">{t(`customer.card.body-${step}`)}</p>
            </div>
          ))}
        </div>
        <Button
          size="lg"
          className="w-full rounded-md h-[42px] signal-text-l"
          onClick={onAcknowledge}
        >
          {t('button.acknowledge')}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
