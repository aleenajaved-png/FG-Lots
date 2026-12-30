import { useRef, useState } from 'react';
import { useDebouncedCallback } from './useDebouncedCallback';

const HOVER_DELAY = 200;
const keyOf = (feature) =>
  feature ? `${feature.source}-${feature.properties.lotId}-${feature.properties.code}` : null;

/** Tracks which lot or zip code boundary is under the pointer. */
export function useMapHover({ isPaused }) {
  const current = useRef(null);
  const [isOverFeature, setIsOverFeature] = useState(false);
  const [highlightedLotId, setHighlightedLotId] = useState(null);
  const [labelLotId, setLabelLotId] = useState(null);
  const [labelZipCode, setLabelZipCode] = useState(null);

  const enter = useDebouncedCallback(({ lotId, code }) => {
    if (isPaused.current) return;
    if (code) {
      setLabelZipCode(code);
      return;
    }
    setLabelLotId(lotId);
    setHighlightedLotId(lotId);
  }, HOVER_DELAY);

  const leave = useDebouncedCallback(({ code, nearby }) => {
    if (code) {
      setLabelZipCode(null);
      return;
    }
    // In the state view the label stays until another lot is hovered, so it can be clicked.
    if (nearby) setLabelLotId(null);
    setHighlightedLotId(null);
  }, HOVER_DELAY);

  return {
    isOverFeature,
    highlightedLotId,
    labelLotId,
    labelZipCode,

    update(feature = null) {
      if (keyOf(feature) === keyOf(current.current)) return;
      if (current.current) leave(current.current.properties);
      if (feature) enter(feature.properties);
      current.current = feature;
      setIsOverFeature(Boolean(feature));
    },

    clearZipCode: () => setLabelZipCode(null),
    clearLot() {
      setLabelLotId(null);
      setHighlightedLotId(null);
    },
  };
}
