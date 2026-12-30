import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  CollapseIcon,
  ExpandIcon,
  PinIcon,
  PopulationIcon,
  RangeIcon,
  StateIcon,
} from '@/components/icons';
import { LotsMap } from '@/components/map/LotsMap';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getNearbyMarkets } from '@/lib/api';
import { MAP_LEVELS } from '@/lib/constants';
import { formatNumber } from '@/lib/utils';
import { NearbyLots } from './NearbyLots';
import { PriceHistory } from './PriceHistory';
import { ZipCodes } from './ZipCodes';

export function LotDetail({ lot, leadsByZoom, onNearbyLotClick, onSubmitInterest }) {
  const t = useTranslations();
  const [serviceArea, setServiceArea] = useState(0);
  const [nearbyLots, setNearbyLots] = useState([]);
  const [loadingNearby, setLoadingNearby] = useState(true);
  const [showZipCodes, setShowZipCodes] = useState(false);
  const [ctaOffScreen, setCtaOffScreen] = useState(false);
  const ctaRef = useRef(null);
  const zipCodes = lot.zipCodeNumbers || [];

  const mapView = useMemo(
    () => ({
      level: MAP_LEVELS.market,
      country: lot.countryAbbr,
      state: lot.stateAbbr,
      zipCode: lot.zipCodeNumbers?.[0],
    }),
    [lot],
  );

  // On small screens the button moves to a sticky footer once it scrolls out of view.
  useEffect(() => {
    const element = ctaRef.current;
    const observer = new IntersectionObserver(
      ([entry]) => setCtaOffScreen(!entry.isIntersecting),
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const handleMarketLoad = async (market) => {
    setServiceArea(market?.serviceAreaSqmi);
    if (!market) {
      setLoadingNearby(false);
      return;
    }
    setLoadingNearby(true);
    const payload = await getNearbyMarkets(market.id);
    if (payload?.data) setNearbyLots(payload.data.markets || []);
    setLoadingNearby(false);
  };

  const submitButton = (
    <Button
      size="lg"
      className="w-full rounded-md h-[42px] signal-text-l"
      onClick={onSubmitInterest}
    >
      {t('button.submitExpressionInterest')}
    </Button>
  );

  return (
    <div className="overflow-hidden sm:overflow-auto h-full w-full">
      <div className="grid grid-cols-12 gap-x-6 bg-white sm:gap-4 h-full">
        <div className="col-span-3 sm:col-span-12 py-6 flex sm:overflow-visible overflow-auto flex-col gap-6">
          <div>
            <div className="pb-6">
              <div className="flex items-center justify-between gap-6">
                <h4 className="text-gray-900">
                  {t('main-entity')} {lot.name}
                </h4>
                <StatusBadge status={lot.status} />
              </div>
              <h4 className="text-primary-900 pt-4">
                {lot.price ? `$${formatNumber(lot.price)}` : 0} {t('customer.DetailCard.price')}
              </h4>
            </div>
            <div className="flex flex-col gap-3">
              <ul className="flex flex-col gap-3">
                <li className="flex items-center gap-2">
                  <PopulationIcon />
                  <span className="signal-text-s text-gray-700">
                    {formatNumber(lot.population) || 0} {t('customer.DetailCard.population')}
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <RangeIcon />
                  <span className="signal-text-s text-gray-700">
                    {formatNumber(serviceArea) || 0} sq mi {t('customer.DetailCard.serviceArea')}
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <StateIcon />
                  <span className="signal-text-s text-gray-700">
                    {lot.stateName ? `${lot.stateName}, ${lot.stateAbbr}` : ''}
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <PinIcon />
                  <span className="signal-text-s text-gray-700 flex flex-row items-center gap-1">
                    {formatNumber(zipCodes.length) || 0} {t('customer.DetailCard.zipcodes')}
                    {showZipCodes ? (
                      <CollapseIcon
                        className="cursor-pointer"
                        onClick={() => setShowZipCodes(false)}
                      />
                    ) : (
                      <ExpandIcon className="cursor-pointer" onClick={() => setShowZipCodes(true)} />
                    )}
                  </span>
                </li>
                {showZipCodes && zipCodes.length > 0 && (
                  <li className="pt-1">
                    <ZipCodes zipCodes={zipCodes} />
                  </li>
                )}
              </ul>
            </div>
            <div
              ref={ctaRef}
              className={`pt-4 transition-opacity duration-300 ${ctaOffScreen ? 'hidden' : 'block'}`}
            >
              <h6 className="text-primary-900 py-2">Interested in this area?</h6>
              {submitButton}
            </div>
            <div
              className={`sm:absolute sm:w-full sm:w-[-webkit-fill-available] sm:z-[99999] sm:bottom-0 sm:gap-4 left-0 sm:left-0 sm:right-0 sm:p-4 sm:bg-white sm:border-t sm:border-gray-50 transition-opacity duration-300 ${
                ctaOffScreen ? 'block' : 'hidden'
              }`}
            >
              {submitButton}
            </div>
          </div>
          {lot.purchaseHistory && <PriceHistory history={lot.purchaseHistory} />}
        </div>
        <div className="col-span-9 sm:col-span-12 p-6 sm:overflow-visible overflow-auto flex flex-col gap-6 border-l-2 sm:px-0 sm:py-6 sm:border-l-0 sm:border-t-2 border-gray-50">
          <div className="rounded-lg min-h-[450px] border border-gray-50 sm:pb-4">
            <div className="h-[450px] bg-gray-50 overflow-hidden rounded-lg">
              <LotsMap
                single
                leadsByZoom={leadsByZoom}
                containerClass="h-[450px] rounded-b-lg"
                mapView={mapView}
                onMarketLoad={handleMarketLoad}
              />
            </div>
          </div>
          <div className="flex flex-col gap-6 sm:mb-[100px]">
            <NearbyLots
              title="Nearby Lots"
              lots={nearbyLots}
              loading={loadingNearby}
              onLotClick={onNearbyLotClick}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
