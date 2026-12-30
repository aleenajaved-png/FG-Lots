import { useRef } from 'react';

const BUTTON_CLASS =
  'flex h-10 w-10 items-center justify-center text-[#666666] hover:text-[#333333] active:text-[#111111]';

export function ZoomControl({ map }) {
  const target = useRef(null);

  // Quick clicks add up instead of restarting from wherever the animation is.
  const zoomBy = (delta) => {
    const from = map.isZooming() && target.current !== null ? target.current : map.getZoom();
    target.current = Math.min(Math.max(from + delta, map.getMinZoom()), map.getMaxZoom());
    map.zoomTo(target.current, { duration: 250 });
  };

  return (
    <div className="absolute bottom-6 right-[10px] w-10 rounded-[2px] bg-white shadow-[0_1px_4px_-1px_rgba(0,0,0,0.3)]">
      <button type="button" aria-label="Zoom in" className={BUTTON_CLASS} onClick={() => zoomBy(1)}>
        <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
          <path d="M18 7h-7V0H7v7H0v4h7v7h4v-7h7z" transform="translate(2 2) scale(.7778)" />
        </svg>
      </button>
      <div className="mx-[5px] h-px bg-[#e6e6e6]" />
      <button
        type="button"
        aria-label="Zoom out"
        className={BUTTON_CLASS}
        onClick={() => zoomBy(-1)}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
          <path d="M0 7h18v4H0z" transform="translate(2 2) scale(.7778)" />
        </svg>
      </button>
    </div>
  );
}
