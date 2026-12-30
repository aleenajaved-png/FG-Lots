/** White bubble with the lot name, shown while hovering a boundary. */
export function LotLabel({ title, onClick }) {
  return (
    <div
      className="relative py-1 w-fit text-nowrap px-1 flex flex-col gap-[2px] z-10 justify-center items-center signal-text-xxs bg-white rounded-lg border-1 border-gray-50 shadow-sm"
      onClick={onClick}
    >
      <span className="text-black flex items-center gap-1">{title}</span>
      <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-t-8 border-t-white border-x-8 border-x-transparent" />
    </div>
  );
}

export function ZipCodeLabel({ code }) {
  return (
    <div className="bg-gray-800 text-white rounded-lg w-[50px] text-center py-1">{code}</div>
  );
}

/** Round bubble with a state's lot count, shown on the country map. */
export function StateMarker({ state, onClick }) {
  return (
    <button
      type="button"
      aria-label={`${state.stateName}: ${state.marketsCount}`}
      className="flex h-6 w-6 items-center justify-center whitespace-nowrap rounded-full bg-[#19867F] font-[Roboto,Arial,sans-serif] text-[12px] text-white"
      onClick={onClick}
    >
      {state.marketsCount}
    </button>
  );
}
