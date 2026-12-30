import { useEffect, useMemo, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { AttributionControl, Layer, Map as MapView, Marker, Source } from 'react-map-gl/maplibre';
import { Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useDebouncedCallback } from '@/hooks/useDebouncedCallback';
import { useMapHover } from '@/hooks/useMapHover';
import { useNearbyLots } from '@/hooks/useNearbyLots';
import { getMapArea, getStateCounts } from '@/lib/api';
import { basemapStyle } from '@/lib/basemap';
import { MAP_CENTER, MAP_LEVELS, MAP_ZOOM } from '@/lib/constants';
import { hiddenHeatPaint, leadHeatFeatures, leadHeatPaint } from '@/lib/lead-heat';
import { lotFeatures, toCollection, zipCodeFeatures } from '@/lib/map-features';
import { lotPaint, zipCodePaint } from '@/lib/map-styles';
import { LeadHeatControl } from './LeadHeatControl';
import { LotPopup } from './LotPopup';
import { LotLabel, StateMarker, ZipCodeLabel } from './MapLabels';
import { MapLegend } from './MapLegend';
import { MapLoader } from './MapLoader';
import { ZoomControl } from './ZoomControl';

const NO_PARAMS = {};
const INTERACTIVE_LAYERS = ['zip-codes-fill', 'lots-fill'];
const FIT_PADDING = 45;
const SINGLE_TOOLBAR = 'top-[24px] left-[24px] xsm:top-[10px] xsm:left-[10px]';
/**
 * Stacks when there's no room beside the status legend. On tablets and phones it clears the search
 * panel, which covers the top of the map and grows as its text wraps.
 */
const MAIN_TOOLBAR =
  'top-[24px] left-[24px] [@media(max-width:1380px)]:flex-col md:top-[96px] xsm:top-[108px] xsm:left-[10px] [@media(max-width:374px)]:top-[134px]';
/** Zooming out this many levels from where the view settled leaves the current level. */
const ZOOM_OUT_THRESHOLD = 2;

/** Pins its children's top-left corner to a { lat, lng } point. */
const Overlay = ({ coordinates, zIndex, children }) => (
  <Marker
    longitude={coordinates.lng}
    latitude={coordinates.lat}
    anchor="top-left"
    className="map-overlay"
    style={{ zIndex }}
  >
    {children}
  </Marker>
);

/**
 * Three levels: country (count bubble per state) -> state (every lot boundary) -> market (one lot's
 * zip codes, plus surrounding lots as you pan). `single` renders one lot with no controls around it.
 * `toolbar` goes in the top-left corner. The leads switch sits next to it, or to the left of the zoom
 * buttons with `leadsByZoom`.
 */
export function LotsMap({
  single = false,
  leadsByZoom = false,
  toolbar,
  containerClass,
  legendClass,
  mapView,
  queryParams = NO_PARAMS,
  onStatusChange,
  onMarketLoad,
  onMarkerClick,
  onMarketClick,
  onViewDetails,
  onZoomOut,
}) {
  const t = useTranslations();

  const [map, setMap] = useState(null);
  const [isReady, setIsReady] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const [camera, setCamera] = useState(null);
  const settledZoom = useRef(null);
  const popupHovered = useRef(false);
  const wasDragged = useRef(false);

  const [states, setStates] = useState([]);
  const [stateLots, setStateLots] = useState([]);
  const [market, setMarket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [popupLot, setPopupLot] = useState(null);
  const [showHeat, setShowHeat] = useState(true);

  const nearby = useNearbyLots();
  const hover = useMapHover({ isPaused: popupHovered });

  const lotsById = useMemo(
    () => new Map([...stateLots, ...nearby.lots].map((lot) => [lot.id, lot])),
    [stateLots, nearby.lots],
  );

  // The selected lot is drawn by its zip codes instead of its outline.
  const lotsData = useMemo(() => {
    const isUnselected = ({ id }) => id !== market?.id;
    return toCollection([
      ...lotFeatures(stateLots.filter(isUnselected), false),
      ...lotFeatures(nearby.lots.filter(isUnselected), true),
    ]);
  }, [stateLots, nearby.lots, market]);
  const zipCodesData = useMemo(() => toCollection(zipCodeFeatures(market)), [market]);
  const heatData = useMemo(() => {
    const lots = [...lotsById.values()];
    if (market && !lotsById.has(market.id)) lots.push(market);
    return toCollection(leadHeatFeatures(lots));
  }, [lotsById, market]);

  const resetLots = () => {
    setMarket(null);
    setStates([]);
    setStateLots([]);
    nearby.reset();
  };

  const loadCountry = async (signal) => {
    const payload = await getStateCounts(queryParams, { signal });
    if (payload?.statusCode === 'canceled') return;
    // South last, so overlapping bubbles stack the way they do on the live map.
    setStates(
      (payload?.data?.states || [])
        .filter(({ marketsCount }) => marketsCount > 0)
        .sort((a, b) => b.coordinates.lat - a.coordinates.lat),
    );
    setCamera({ center: MAP_CENTER, zoom: MAP_ZOOM.country });
    setLoading(false);
  };

  const loadState = async (signal) => {
    const payload = await getMapArea(mapView, queryParams, { signal });
    if (payload?.statusCode === 'canceled') return;
    const { state, markets = [] } = payload?.data || {};
    setStateLots(markets);
    if (state?.coordinates) {
      setCamera({
        center: state.coordinates,
        boundingBox: state.boundingBox,
        zoom: MAP_ZOOM.state,
      });
    }
    setLoading(false);
  };

  const loadMarket = async (signal) => {
    const payload = await getMapArea(mapView, queryParams, { signal });
    if (payload?.statusCode === 'canceled') return;
    const nextMarket = payload?.data?.market || null;
    setMarket(nextMarket);
    if (nextMarket?.coordinates) {
      setCamera({
        center: nextMarket.coordinates,
        boundingBox: nextMarket.boundingBox,
        zoom: MAP_ZOOM.market,
      });
    }
    onMarketLoad?.(nextMarket);
    setLoading(false);
  };

  useEffect(() => {
    if (!mapView.level) return undefined;
    const controller = new AbortController();

    hover.clearZipCode();
    setPopupLot(null);
    setLoading(true);
    popupHovered.current = false;

    if (mapView.level === MAP_LEVELS.market) {
      loadMarket(controller.signal);
    } else {
      resetLots();
      hover.clearLot();
      if (mapView.level === MAP_LEVELS.state) loadState(controller.signal);
      else loadCountry(controller.signal);
    }

    return () => {
      controller.abort();
      nearby.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapView, queryParams]);

  useEffect(() => {
    if (!map || !camera) return;
    const { center, boundingBox, zoom } = camera;
    // Marks the move as ours, so it doesn't count as the user zooming.
    const eventData = { isProgrammatic: true };
    if (boundingBox) {
      const bounds = new maplibregl.LngLatBounds();
      boundingBox.forEach((point) => bounds.extend(point));
      map.fitBounds(bounds, { padding: FIT_PADDING, duration: 0 }, eventData);
    } else {
      map.jumpTo({ center, zoom }, eventData);
    }
    settledZoom.current = map.getZoom();
  }, [map, camera]);

  const fetchNearby = () => {
    if (single || !map || mapView.level === MAP_LEVELS.country) return;
    const shownIds = stateLots.map(({ id }) => id);
    if (market) shownIds.push(market.id);
    const bounds = map.getBounds();
    const toPoint = (lngLat) => {
      const { lat, lng } = lngLat.wrap();
      return { lat, lng };
    };
    nearby.fetch(
      { northEast: toPoint(bounds.getNorthEast()), southWest: toPoint(bounds.getSouthWest()) },
      shownIds,
    );
  };

  const handleUserZoom = useDebouncedCallback(() => {
    if (single || !map) return;
    const zoomedOut = map.getZoom() <= settledZoom.current - ZOOM_OUT_THRESHOLD + 0.01;
    if (zoomedOut && mapView.level === MAP_LEVELS.state) onZoomOut(MAP_LEVELS.country);
    else if (zoomedOut && mapView.level === MAP_LEVELS.market) onZoomOut(MAP_LEVELS.state);
    else fetchNearby();
  }, 300);

  // Labels and popups sit inside the map element, so their events also reach the map.
  const isOnCanvas = (event) => event.originalEvent.target === map?.getCanvas();

  const handleMouseMove = (event) => {
    if (isOnCanvas(event)) hover.update(event.features?.[0]);
  };

  const handleMouseOut = (event) => {
    if (!map?.getContainer().contains(event.originalEvent.relatedTarget)) hover.update();
  };

  const handleClick = (event) => {
    const feature = event.features?.[0];
    if (!feature || !onMarketClick || !isOnCanvas(event)) return;
    const { lotId, nearby: isNearby } = feature.properties;
    if (mapView.level !== MAP_LEVELS.state && !isNearby) return;
    const lot = lotsById.get(lotId);
    if (lot) onMarketClick(lot);
  };

  // A zip code reached through search gets a permanent label.
  const searchedZipCode = useMemo(() => {
    if (mapView.level !== MAP_LEVELS.market || mapView.isSearched !== 'true') return null;
    return market?.zipCodes?.find(({ code }) => code === mapView.zipCode);
    // The label belongs to the loaded market, so wait for it rather than following mapView.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [market]);

  if (hasFailed) {
    return (
      <div className="relative w-full h-full signal-text-s text-center flex justify-center items-center text-wrap p-4">
        <div className="absolute top-[24px] left-[24px]">{toolbar}</div>
        {t('map.error.loading')}
      </div>
    );
  }

  const lotStyle = lotPaint(hover.highlightedLotId, showHeat);
  const zipCodeStyle = zipCodePaint(searchedZipCode?.code, showHeat);
  const leadsSwitch = !loading && mapView.level !== MAP_LEVELS.country && (
    <LeadHeatControl active={showHeat} onToggle={() => setShowHeat(!showHeat)} />
  );
  const labelLot = lotsById.get(hover.labelLotId);
  const labelZipCode = market?.zipCodes?.find(({ code }) => code === hover.labelZipCode);

  return (
    <div className={`relative w-full overflow-hidden ${containerClass}`}>
      <MapView
        ref={(ref) => setMap(ref?.getMap() || null)}
        mapLib={maplibregl}
        mapStyle={basemapStyle}
        initialViewState={{
          longitude: MAP_CENTER.lng,
          latitude: MAP_CENTER.lat,
          zoom: MAP_ZOOM.default,
        }}
        style={{ position: 'absolute', inset: 0, zIndex: 0 }}
        cursor={hover.isOverFeature ? 'pointer' : undefined}
        attributionControl={false}
        interactiveLayerIds={INTERACTIVE_LAYERS}
        dragPan={!loading}
        scrollZoom={!loading}
        doubleClickZoom={!loading}
        touchZoomRotate={!loading}
        keyboard={!loading}
        dragRotate={false}
        touchPitch={false}
        maxPitch={0}
        onLoad={({ target }) => {
          target.touchZoomRotate.disableRotation();
          target.keyboard.disableRotation();
          setIsReady(true);
        }}
        onError={({ error }) => {
          console.error(error);
          if (!map) setHasFailed(true); // Couldn't start at all, e.g. no WebGL.
        }}
        onZoomEnd={(event) => {
          if (!event.isProgrammatic) handleUserZoom();
        }}
        onDragEnd={() => {
          wasDragged.current = true;
        }}
        onMoveEnd={() => {
          // The map keeps gliding after a drag, so wait for it to stop.
          if (wasDragged.current) fetchNearby();
          wasDragged.current = false;
        }}
        onMouseMove={handleMouseMove}
        onMouseOut={handleMouseOut}
        onClick={handleClick}
      >
        <AttributionControl position="bottom-right" compact={false} />
        <Source id="lots" type="geojson" data={lotsData}>
          <Layer id="lots-fill" type="fill" paint={lotStyle.fill} />
        </Source>
        <Source id="zip-codes" type="geojson" data={zipCodesData}>
          <Layer id="zip-codes-fill" type="fill" paint={zipCodeStyle.fill} />
        </Source>
        {/* The low maxzoom keeps leads just off screen loaded, so their heat isn't cut off. */}
        <Source id="lead-heat" type="geojson" data={heatData} maxzoom={6}>
          <Layer
            id="lead-heat"
            type="heatmap"
            paint={showHeat ? leadHeatPaint : hiddenHeatPaint}
          />
        </Source>
        <Layer id="lots-line" source="lots" type="line" paint={lotStyle.line} />
        <Layer id="zip-codes-line" source="zip-codes" type="line" paint={zipCodeStyle.line} />

        {!loading &&
          mapView.level === MAP_LEVELS.country &&
          states.map((state) => (
            <Marker
              key={`${state.countryAbbr}-${state.stateAbbr}`}
              longitude={state.coordinates.lng}
              latitude={state.coordinates.lat}
              className="map-overlay"
            >
              <StateMarker state={state} onClick={() => onMarkerClick(state)} />
            </Marker>
          ))}
        {labelZipCode && (
          <Overlay coordinates={labelZipCode.coordinates}>
            <ZipCodeLabel code={labelZipCode.code} />
          </Overlay>
        )}
        {labelLot && (
          <Overlay coordinates={labelLot.coordinates}>
            <LotLabel
              title={labelLot.name}
              onClick={() => {
                if (!single) setPopupLot(labelLot);
              }}
            />
          </Overlay>
        )}
        {popupLot && (
          <Overlay coordinates={popupLot.coordinates} zIndex={20}>
            <LotPopup
              lot={popupLot}
              onClose={() => {
                popupHovered.current = false;
                setPopupLot(null);
              }}
              onMouseEnter={() => {
                popupHovered.current = true;
              }}
              onMouseLeave={() => {
                popupHovered.current = false;
              }}
              onViewDetails={onViewDetails}
            />
          </Overlay>
        )}
        {searchedZipCode && (
          <Overlay coordinates={searchedZipCode.coordinates}>
            <ZipCodeLabel code={searchedZipCode.code} />
          </Overlay>
        )}
      </MapView>

      {(!isReady || (single && loading)) && (
        <div className="absolute inset-0 z-20 flex justify-center items-center p-4 bg-white bg-opacity-50">
          <MapLoader hideText={single} />
        </div>
      )}
      {map && !loading && <ZoomControl map={map} />}
      <div className={`absolute flex items-start gap-3 ${single ? SINGLE_TOOLBAR : MAIN_TOOLBAR}`}>
        {toolbar}
        {!leadsByZoom && leadsSwitch}
      </div>
      {leadsByZoom && <div className="absolute bottom-6 right-[62px] xsm:bottom-9">{leadsSwitch}</div>}
      {!single && (
        <MapLegend
          className={legendClass}
          status={queryParams.status}
          onStatusChange={onStatusChange}
        />
      )}
      {!single && isReady && (loading || nearby.loading) && (
        <div className="bg-white rounded-lg h-11 w-11 flex items-center justify-center absolute top-[calc(50%-22px)] left-[calc(50%-22px)] z-20 shadow-mapDo">
          <Loader2 size={24} className="animate-spin text-gray-800 shadow-lg" />
        </div>
      )}
    </div>
  );
}
