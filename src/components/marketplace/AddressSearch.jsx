import { useEffect, useRef, useState } from 'react';
import { CrossIcon, SearchIcon } from '@/components/icons';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useDebouncedCallback } from '@/hooks/useDebouncedCallback';
import { getSuggestions } from '@/lib/api';

export function AddressSearch({ placeholder, queryParams, onChange, onClear }) {
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const [lots, setLots] = useState([]);
  const [locations, setLocations] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(null);
  const [focused, setFocused] = useState(false);

  const options = [...lots, ...locations];

  useEffect(() => {
    const closeOnOutsideClick = (event) => {
      if (!containerRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('mouseup', closeOnOutsideClick);
    document.addEventListener('touchend', closeOnOutsideClick);
    return () => {
      document.removeEventListener('mouseup', closeOnOutsideClick);
      document.removeEventListener('touchend', closeOnOutsideClick);
    };
  }, []);

  useEffect(() => {
    inputRef.current.value = queryParams.searchText;
  }, [queryParams.searchText]);

  const fetchSuggestions = useDebouncedCallback(async (search) => {
    if (!search && queryParams.search) onClear();
    setLoading(true);
    const payload = await getSuggestions(search);
    setLots((payload?.data?.markets || []).map((item) => ({ ...item, type: 'market' })));
    setLocations(
      (payload?.data?.googleSuggestions || []).map((item) => ({ ...item, type: 'google' })),
    );
    setLoading(false);
    setOpen(true);
    setActiveIndex(null);
  }, 500);

  const select = (item) => {
    onChange({ queryParams: { ...queryParams, search: item?.value?.trim() }, item });
    inputRef.current.value = item.label;
    setOpen(false);
  };

  const clear = () => {
    if (queryParams.search || queryParams.searchText) onClear();
    inputRef.current.value = '';
    setOpen(false);
  };

  const handleKeyDown = (event) => {
    if (!open || !options.length) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((index) => (index === null || index >= options.length - 1 ? 0 : index + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) => (index === null || index <= 0 ? options.length - 1 : index - 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      select(options[activeIndex ?? 0]);
    }
  };

  const renderGroup = (title, items, offset) =>
    items.length > 0 && (
      <>
        <li className="px-5 py-3.5 flex flex-col items-start text-gray-600 gap-3.5 border-b-1 border-gray-50 cursor-pointer">
          {title}
        </li>
        {items.map((item, index) => (
          <li
            key={`${item.type}-${item.id ?? item.placeId ?? index}`}
            className={`px-5 py-3.5 flex flex-col items-start gap-3.5 cursor-pointer hover:bg-gray-50 ${
              activeIndex === offset + index ? 'bg-gray-100' : ''
            }`}
            onClick={() => select(item)}
          >
            <span className="signal-text-l text-gray-900">{item.label}</span>
          </li>
        ))}
      </>
    );

  return (
    <div
      ref={containerRef}
      className={`relative w-full z-20 ${focused ? 'sm:absolute sm:left-2 sm:right-2' : ''}`}
      onKeyDown={handleKeyDown}
    >
      <Input
        ref={inputRef}
        icon={<SearchIcon />}
        iconEnd={
          (queryParams.searchText || inputRef.current?.value) && (
            <CrossIcon className="cursor-pointer" onClick={clear} />
          )
        }
        className="min-w-[240px] w-full xsm:min-w-[224px] h-[42px] xsm:min-w-[92px] xsm:w-full px-md py-sm pl-[42px] rounded-xsm"
        placeholder={placeholder}
        defaultValue={queryParams.searchText}
        autoComplete="off"
        onInput={(event) => fetchSuggestions(event.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      {loading ? (
        <div className="py-0 px-0 w-full max-w-[604px] absolute top-[41px] left-0 bg-white border-1 border-gray-100 rounded-sm shadow-md max-h-[200px] overflow-y-auto z-20">
          <Skeleton className="h-5 m-4" />
          <Skeleton className="h-5 m-4" />
        </div>
      ) : (
        open && (
          <div className="py-0 px-0 w-full max-w-[604px] absolute top-[41px] left-0 bg-white border-1 border-gray-100 rounded-b-sm shadow-md max-h-[362px] overflow-y-auto">
            <ul>
              {renderGroup('Lots', lots, 0)}
              {renderGroup('Locations', locations, lots.length)}
            </ul>
          </div>
        )
      )}
    </div>
  );
}
