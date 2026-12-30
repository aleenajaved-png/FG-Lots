'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { LotsMap } from '@/components/map/LotsMap';
import { PanelToggleIcon } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { MarketListProvider, useMarketList } from '@/context/MarketListProvider';
import { MarketStatsProvider } from '@/context/MarketStatsProvider';
import { useLayout } from '@/hooks/useLayout';
import { parseAddress } from '@/lib/address';
import { getAddress } from '@/lib/api';
import { LAYOUTS, STEPS_ACKNOWLEDGED_KEY } from '@/lib/constants';
import { AddressSearch } from './AddressSearch';
import { DesktopNotice } from './DesktopNotice';
import { Header } from './Header';
import { HowItWorksDialog } from './HowItWorksDialog';
import { InterestDialog } from './InterestDialog';
import { ListHeading } from './ListHeading';
import { LotDetailDialog } from './LotDetailDialog';
import { LotList } from './LotList';
import { MapListToggle } from './MapListToggle';
import { PriceFilter } from './PriceFilter';
import { StatusTabs } from './StatusTabs';

export default function MarketplacePage() {
  return (
    <MarketListProvider>
      <MarketStatsProvider>
        <Marketplace />
      </MarketStatsProvider>
    </MarketListProvider>
  );
}

function Marketplace() {
  const t = useTranslations();
  const {
    queryParams,
    pagination,
    showList,
    result,
    loading,
    mapView,
    selectedMarket,
    selectedTop,
    dispatch,
    clearSearch,
    handleStatusChange,
    handleMarkerClick,
    handleMarketClick,
    handleAddressSearch,
    handleZoomOut,
    loadNextPage,
  } = useMarketList();

  const [layout, setLayout] = useLayout();
  const [showNotice, setShowNotice] = useState(true);
  const [showSteps, setShowSteps] = useState(
    () => !sessionStorage.getItem(STEPS_ACKNOWLEDGED_KEY),
  );
  const [detailLot, setDetailLot] = useState(null);
  const [selectedLots, setSelectedLots] = useState([]);
  const [showInterest, setShowInterest] = useState(false);

  useEffect(() => {
    document.body.classList.toggle('md:overflow-hidden', showList);
  }, [showList]);

  const toggleList = () => dispatch({ type: 'UPDATE_SHOW_LIST', payload: !showList });

  const openDetail = (lot) => setDetailLot(lot || null);
  const closeDetail = () => setDetailLot(null);

  const toggleLot = (lot) =>
    setSelectedLots((lots) =>
      lots.some(({ id }) => id === lot.id)
        ? lots.filter(({ id }) => id !== lot.id)
        : [...lots, lot],
    );

  const removeLot = (lot) => {
    const remaining = selectedLots.filter(({ id }) => id !== lot.id);
    setSelectedLots(remaining);
    if (!remaining.length) setShowInterest(false);
  };

  const handleSearch = async ({ queryParams: params, item }) => {
    if (!params?.search) {
      clearSearch();
      return;
    }
    if (item.type === 'google') {
      const address = parseAddress(await getAddress(item.placeId));
      handleAddressSearch({ ...address, streetAddress: item.label });
      return;
    }
    const { market } = item;
    handleAddressSearch({
      zipCode: { abbr: market.zipCode },
      state: { abbr: market.stateAbbr },
      country: { abbr: market.countryAbbr },
      streetAddress: item.label,
      isSearched: 'false',
    });
  };

  return (
    <div className="flex h-screen flex-col relative">
      <Header layout={layout} onLayoutChange={setLayout} />
      <div className="flex md:grid h-[calc(100vh-78px)] mt-[78px]">
        <div
          className={`flex h-full flex-col max-w-[528px] border-r-1 border-gray-50 md:order-1 md:max-w-full md:fixed md:bottom-0 ${
            showList
              ? 'w-full md:h-[calc(100vh-300px)]'
              : 'w-0 md:h-[30px] md:w-full md:flex xsm:h-[18px]'
          } lg:overflow-visible overflow-hidden md:z-10 bg-white md:shadow-md transition-all duration-700 ease-in-out`}
        >
          <div
            className={`px-6 py-[18px] flex items-center justify-between gap-lg md:w-full md:bg-white md:fixed md:top-[78px] md:z-10 md:shadow-md xsm:shadow-none sm:flex-col ${
              showNotice ? 'sm:px-0 sm:py-0' : 'sm:px-0 sm:pb-0'
            }`}
          >
            {showNotice && <DesktopNotice onClose={() => setShowNotice(false)} />}
            <div className="w-full">
              <ListHeading onHowItWorks={() => setShowSteps(true)} />
              <div className="flex justify-start relative gap-lg flex-1 xsm:justify-center xsm:gap-[2px] sm:px-2 sm:pb-[18px] xsm:pb-[12px]">
                <AddressSearch
                  placeholder={t('customer.addressSearch.placeholder')}
                  queryParams={queryParams}
                  onChange={handleSearch}
                  onClear={clearSearch}
                />
                <PriceFilter
                  queryParams={queryParams}
                  onUpdate={(payload) => dispatch({ type: 'UPDATE_QUERY_PARAMS', payload })}
                />
              </div>
            </div>
          </div>
          <Button
            variant="link"
            size="icon_no_padding"
            className={`p-1 hidden rounded-[100px] bg-white self-center mt-[-21px] md:flex border-1 border-gray-100 shadow-lg h-[42px] min-h-[42px] w-[42px] items-center justify-center xsm:h-[32px] xsm:min-h-[32px] xsm:w-[32px] xsm:p-0 xsm:mt-[-16px] ${
              showList ? '' : 'rotate-180'
            }`}
            onClick={toggleList}
          >
            <PanelToggleIcon />
          </Button>
          <StatusTabs status={queryParams.status} onStatusChange={handleStatusChange} />
          <LotList
            className="flex-1 min-h-0"
            lots={result?.markets}
            pageNo={pagination.pageNo}
            loading={loading}
            highlightedLot={selectedMarket}
            highlightedFirst={selectedTop}
            selectedLots={selectedLots}
            onNextPage={loadNextPage}
            onLotClick={openDetail}
            onLotSelect={toggleLot}
            onCancelSelection={() => setSelectedLots([])}
            onSubmitInterest={() => setShowInterest(true)}
          />
        </div>
        <div className="w-full h-full relative md:h-[calc(100vh-158px)] md:mt-[78px]">
          <LotsMap
            containerClass="h-full md:h-[calc(100vh-160px)] xsm:h-[calc(100vh-161px)]"
            mapView={mapView}
            queryParams={queryParams}
            leadsByZoom={layout === LAYOUTS.b}
            toolbar={<MapListToggle showList={showList} onClick={toggleList} />}
            legendClass={showNotice ? 'sm:top-[36px] xsm:top-[18px]' : 'xsm:top-[0px]'}
            onStatusChange={handleStatusChange}
            onMarketLoad={(market) =>
              dispatch({
                type: 'SET_SELECTED_MARKET',
                payload: { selectedMarket: market, selectedTop: true },
              })
            }
            onMarkerClick={handleMarkerClick}
            onMarketClick={handleMarketClick}
            onViewDetails={openDetail}
            onZoomOut={handleZoomOut}
          />
        </div>
      </div>

      {showSteps && (
        <HowItWorksDialog
          onClose={() => setShowSteps(false)}
          onAcknowledge={() => {
            setShowSteps(false);
            sessionStorage.setItem(STEPS_ACKNOWLEDGED_KEY, 'true');
          }}
        />
      )}
      <LotDetailDialog
        lot={detailLot}
        locked={showInterest}
        leadsByZoom={layout === LAYOUTS.b}
        onNearbyLotClick={openDetail}
        onClose={closeDetail}
        onSubmitInterest={(lot) => {
          setSelectedLots((lots) => (lots.some(({ id }) => id === lot.id) ? lots : [...lots, lot]));
          setShowInterest(true);
        }}
      />
      <InterestDialog
        open={showInterest}
        selectedLots={selectedLots}
        onRemoveLot={removeLot}
        onAddMore={() => {
          setShowInterest(false);
          closeDetail();
        }}
        onClose={() => {
          setShowInterest(false);
          setSelectedLots([]);
          closeDetail();
        }}
      />
    </div>
  );
}
