import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { CloseIcon, CrossIcon } from '@/components/icons';
import { invalidateInterestCache } from '@/lib/api';
import { site } from '@/lib/site';
import { cn } from '@/lib/utils';
import { HubspotForm } from './HubspotForm';

/**
 * "Add more" only hides the panel (it moves off-screen) so the half-filled HubSpot form survives.
 * Closing it, or removing the last lot, ends the session and resets the form.
 */
export function InterestDialog({ open, selectedLots, onRemoveLot, onAddMore, onClose }) {
  const t = useTranslations();
  const titleId = useId();
  const panelRef = useRef(null);
  const [sessionActive, setSessionActive] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const mounted = open || sessionActive;

  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const close = useCallback(() => {
    setSessionActive(false);
    setFormKey((key) => key + 1);
    setSubmitted(false);
    onCloseRef.current();
  }, []);

  const handleSubmitted = useCallback(() => {
    setSubmitted(true);
    invalidateInterestCache();
  }, []);

  useEffect(() => {
    if (open) setSessionActive(true);
  }, [open]);

  useEffect(() => {
    if (!selectedLots.length && sessionActive) close();
  }, [selectedLots.length, sessionActive, close]);

  useEffect(() => {
    if (!open) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('keydown', closeOnEscape);
    document.body.classList.add('overflow-hidden');
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.body.classList.remove('overflow-hidden');
    };
  }, [open, close]);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    if (open) {
      panel.removeAttribute('inert');
      panel.focus({ preventScroll: true });
    } else {
      panel.setAttribute('inert', '');
    }
  }, [open, mounted]);

  if (!mounted) return null;

  return createPortal(
    <>
      {open && (
        <div
          className="fixed inset-0 z-[60] bg-black/60 pointer-events-auto"
          onClick={close}
          aria-hidden="true"
        />
      )}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal={open}
        aria-hidden={!open}
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          'fixed z-[61] flex w-full max-w-5xl flex-col overflow-hidden rounded-xsm border-1 border-gray-300 bg-white py-4 shadow-xl max-h-[80vh] outline-none xsm:max-h-[100vh] xsm:p-4 xsm:pb-6',
          open
            ? 'pointer-events-auto left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2'
            : 'pointer-events-none left-[-9999px] top-0 translate-x-0 translate-y-0',
        )}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between px-6 xsm:px-0">
          <div className="flex flex-col pb-4">
            <div id={titleId} className="text-gray-900 heading-M">
              {t('interestForm.heading')}
            </div>
            <p className="signal-text-xs text-gray-300">
              {t('interestForm.multiLotSubtitle', { tenantName: site.name })}
            </p>
          </div>
          {open && <CloseIcon className="ml-4 cursor-pointer" onClick={close} />}
        </div>
        {selectedLots.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 px-6 pb-4 xsm:px-0">
            {selectedLots.map((lot) => (
              <div
                key={lot.id}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F6] px-3 py-1.5 signal-text-xs text-gray-800"
              >
                <span>
                  {t('main-entity')} {lot.name}
                </span>
                {!submitted && (
                  <button
                    type="button"
                    className="text-gray-500 hover:text-gray-800 leading-none"
                    onClick={() => onRemoveLot(lot)}
                    aria-label={`Remove ${lot.name}`}
                  >
                    <CrossIcon />
                  </button>
                )}
              </div>
            ))}
            {!submitted && (
              <button
                type="button"
                className="inline-flex items-center gap-1 signal-text-xs text-primary-500 hover:opacity-80"
                onClick={onAddMore}
              >
                <Plus className="h-3.5 w-3.5" />
                {t('interestForm.addMore')}
              </button>
            )}
          </div>
        )}
        <div className="h-full min-h-[300px] overflow-auto px-6 no-scrollbar xsm:px-0">
          <HubspotForm key={formKey} selectedLots={selectedLots} onSubmitted={handleSubmitted} />
        </div>
      </div>
    </>,
    document.body,
  );
}
