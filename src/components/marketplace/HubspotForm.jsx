import { useCallback, useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import { Loader2 } from 'lucide-react';
import { site } from '@/lib/site';

const TARGET_ID = 'hubspotFormMulti';

/** Embeds the HubSpot form and fills its hidden fields with the selected lots on submit. */
export function HubspotForm({ selectedLots, onSubmitted }) {
  const [loading, setLoading] = useState(true);
  const created = useRef(false);
  const lotsRef = useRef(selectedLots);
  const onSubmittedRef = useRef(onSubmitted);

  useEffect(() => {
    lotsRef.current = selectedLots;
    onSubmittedRef.current = onSubmitted;
  }, [selectedLots, onSubmitted]);

  const createForm = useCallback(() => {
    const target = document.getElementById(TARGET_ID);
    if (!window.hbspt || created.current || !target) return;
    created.current = true;
    target.innerHTML = '';

    window.hbspt.forms.create({
      portalId: site.hubspot.portalId,
      formId: site.hubspot.formId,
      region: site.hubspot.region,
      target: `#${TARGET_ID}`,
      onFormReady: () => setLoading(false),
      onBeforeFormSubmit: () => {
        const form = target.querySelector('iframe')?.contentDocument;
        if (!form) return;
        const field = (selector) => form.querySelector(selector);
        const setValue = (selector, value) => {
          const input = field(selector);
          if (input && value) input.value = value;
        };
        const email = field('[name$="email"]')?.value;
        const names = lotsRef.current.map(({ name }) => name).join(', ');
        const ids = lotsRef.current.map(({ id }) => id).join(', ');

        setValue('[name$="tenant_id"]', site.hubspot.tenantId);
        setValue('[name$="associated_lots"]', ids);
        if (email !== undefined) {
          setValue('[name$="form_fill"]', `${names} - ${email}`);
          setValue('[name$="form_fill_name"]', `${names} - ${email}`);
          setValue('[name="email"]', email);
        }
      },
      onFormSubmitted: () => {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        onSubmittedRef.current?.();
      },
    });
  }, []);

  useEffect(() => {
    createForm();
  }, [createForm]);

  return (
    <>
      <Script
        src="https://js.hsforms.net/forms/embed/v2.js"
        strategy="afterInteractive"
        onReady={createForm}
      />
      {loading && (
        <div className="bg-white rounded-lg h-11 w-11 flex items-center justify-center absolute top-[calc(50%-22px)] left-[calc(50%-22px)] z-20 shadow-mapDo">
          <Loader2 size={24} className="animate-spin text-gray-800 shadow-lg" />
        </div>
      )}
      <div id={TARGET_ID} />
    </>
  );
}
