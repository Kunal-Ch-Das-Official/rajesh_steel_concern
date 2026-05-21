import { useEffect, useState, useRef, type KeyboardEvent } from "react";
import {
  Loader2,
  Users,
  ChevronRight,
  XCircle,
  ChevronDown,
  Phone,
  Banknote,
} from "lucide-react";
import envConfig from "../../config/envConfig";
import apiUrl from "../../apis/apiUrl";

export interface TypeFactoryWorkerSuggestion {
  id: string;
  labourName: string;
  phoneNumber: string;
  dailyWage: string;
  isFixedWage: boolean;
}

interface TypeFactoryWorkerSuggestionProps {
  onSelect: (item: TypeFactoryWorkerSuggestion) => void;
  inputLabel: string;
  isRequired?: boolean;
  fieldId?: string;
  placeHolderText?: string;
}

export default function FactoryWorkerSuggestion({
  onSelect,
  inputLabel,
  isRequired,
  fieldId,
  placeHolderText,
}: TypeFactoryWorkerSuggestionProps) {
  const [query, setQuery] = useState<string>("");
  const [options, setOptions] = useState<TypeFactoryWorkerSuggestion[]>([]);
  const [showDropdown, setShowDropdown] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null); // Added for scrolling
  const isSelectedRef = useRef(false);

  // 1. Scroll active item into view when using arrow keys
  useEffect(() => {
    if (activeIndex !== -1 && listRef.current) {
      const activeItem = listRef.current.children[activeIndex] as HTMLElement;
      if (activeItem) {
        activeItem.scrollIntoView({
          block: "nearest",
          behavior: "smooth",
        });
      }
    }
  }, [activeIndex]);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch Logic
  useEffect(() => {
    if (isSelectedRef.current) {
      isSelectedRef.current = false;
      return;
    }

    if (query.length < 1) {
      setOptions([]);
      setShowDropdown(false);
      return;
    }

    const controller = new AbortController();

    const fetchSuggestions = async () => {
      try {
        setLoading(true);
        const res = await apiUrl.get(
          envConfig.FACTORY_WORKER_LEDGER_URL,
          {
            params: { data: query },
            signal: controller.signal,
          },
        );

        const data: TypeFactoryWorkerSuggestion[] = res.data;
        setOptions(data);
        setShowDropdown(data.length > 0);
        setActiveIndex(-1);
      } catch (err: any) {
        if (err.name !== "CanceledError") console.error(err);
        setOptions([]);
      } finally {
        setLoading(false);
      }
    };

    const debounce = setTimeout(fetchSuggestions, 300);
    return () => {
      clearTimeout(debounce);
      controller.abort();
    };
  }, [query]);

  const handleSelect = (item: TypeFactoryWorkerSuggestion) => {
    isSelectedRef.current = true;
    setQuery(item.labourName);
    setShowDropdown(false);
    onSelect(item);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!showDropdown || options.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev < options.length - 1 ? prev + 1 : prev));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : prev));
    } else if (e.key === "Enter" && activeIndex >= 0) {
      e.preventDefault();
      handleSelect(options[activeIndex]);
    } else if (e.key === "Escape") {
      setShowDropdown(false);
    }
  };

  return (
    <div
      className={`w-full relative ${showDropdown ? "z-100" : "z-10"}`}
      ref={containerRef}
    >
      <label
        htmlFor={fieldId}
        className="block mb-2 text-sm font-medium text-gray-600"
      >
        {inputLabel}
        {isRequired && <span className="text-rose-500 ml-2">*</span>}
      </label>

      <div className="relative group">
        <input
          id={fieldId}
          type="text"
          value={query}
          placeholder={placeHolderText}
          autoComplete="off"
          onKeyDown={handleKeyDown}
          onFocus={() =>
            query.length > 0 && !isSelectedRef.current && setShowDropdown(true)
          }
          onChange={(e) => {
            setQuery(e.target.value);
            if (isSelectedRef.current) isSelectedRef.current = false;
          }}
          className="bg-white border border-gray-300 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 block w-full p-2.5 text-sm"
        />

        <div className="absolute inset-y-0 right-0 pr-3 flex items-center gap-2">
          {loading && (
            <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />
          )}
          {query && !loading && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setOptions([]);
                setShowDropdown(false);
              }}
              className="text-gray-400 hover:text-rose-500 transition-colors"
            >
              <XCircle className="h-4 w-4" />
            </button>
          )}
          <ChevronDown
            className={`h-4 w-4 text-gray-400 transition-transform ${
              showDropdown ? "rotate-180" : ""
            }`}
          />
        </div>
      </div>

      {showDropdown && (
        <div className="absolute left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-2xl z-9999 overflow-hidden">
          <div
            className="max-h-80 overflow-y-auto overscroll-contain"
            ref={listRef}
          >
            {options.map((item, index) => (
              <div
                key={item.id}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseDown={(e) => {
                  e.preventDefault(); // Prevents selection loss
                  handleSelect(item);
                }}
                className={`flex items-center justify-between px-4 py-3 cursor-pointer border-b last:border-0 border-gray-50 transition-colors ${
                  activeIndex === index
                    ? "bg-blue-50 text-blue-700"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-full transition-colors ${
                      activeIndex === index ? "bg-blue-100" : "bg-gray-100"
                    }`}
                  >
                    <Users
                      className={`h-5 w-5 ${activeIndex === index ? "text-blue-600" : "text-gray-500"}`}
                    />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-bold text-sm">{item.labourName}</span>
                    <div className="flex items-center gap-3 text-[11px] text-gray-500">
                      <span className="flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {item.phoneNumber}
                      </span>
                      <span className="flex items-center gap-1 font-semibold text-gray-700">
                        <Banknote className="h-3 w-3 text-green-600" /> ₹
                        {item.dailyWage}
                      </span>
                    </div>
                  </div>
                </div>
                <ChevronRight
                  className={`h-4 w-4 transition-opacity ${activeIndex === index ? "opacity-100" : "opacity-30"}`}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
