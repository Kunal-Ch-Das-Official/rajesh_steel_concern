import { useEffect, useState, useRef, type KeyboardEvent } from "react";
import {
  Loader2,
  User,
  ChevronRight,
  XCircle,
  ChevronDown,
  CheckCircle2,
} from "lucide-react";
import envConfig from "../../config/envConfig";
import apiUrl from "../../apis/apiUrl";

export interface TypeVendorSuggestion {
  id: string;
  userName: string;
  fullName: string;
  emailId: string;
  isEmailVerified: boolean;
  role: "DIRECTOR" | "EMPLOYEE" | "VENDOR" | "USER" | "HUMAN_RESOURCE";
}

interface VendorSuggestionProps {
  onSelect: (item: TypeVendorSuggestion) => void;
  inputLabel: string;
  isRequired?: boolean;
  fieldId?: string;
  placeHolderText?: string;
}

export default function VendorSuggestion({
  onSelect,
  inputLabel,
  isRequired,
  fieldId,
  placeHolderText,
}: VendorSuggestionProps) {
  const [query, setQuery] = useState<string>("");
  const [options, setOptions] = useState<TypeVendorSuggestion[]>([]);
  const [showDropdown, setShowDropdown] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null); // Added for scroll sync
  const isSelectedRef = useRef(false);

  // 1. Scroll logic: Keep activeIndex in view
  useEffect(() => {
    if (activeIndex !== -1 && listRef.current) {
      const activeElement = listRef.current.children[
        activeIndex
      ] as HTMLElement;
      activeElement?.scrollIntoView({
        block: "nearest",
        behavior: "smooth",
      });
    }
  }, [activeIndex]);

  /* Close dropdown when clicked outside */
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

  /* Fetch suggestions */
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
        const res = await apiUrl.get(envConfig.VENDOR_SUGGETION_LEDGER_URL, {
          params: { q: query },
          signal: controller.signal,
        });

        const data: TypeVendorSuggestion[] = res.data;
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

    const debounce = setTimeout(fetchSuggestions, 250);
    return () => {
      clearTimeout(debounce);
      controller.abort();
    };
  }, [query]);

  const handleSelect = (item: TypeVendorSuggestion) => {
    isSelectedRef.current = true;
    setQuery(item.fullName || item.userName || item.emailId);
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
      className={`w-full relative transition-all ${showDropdown ? "z-100" : "z-10"}`}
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
          className="bg-white border border-gray-300 text-gray-900 rounded-lg focus:outline-none focus:shadow-sm focus:shadow-blue-300 focus:border-blue-400 block w-full p-2 text-sm"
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
              className="cursor-pointer text-gray-400 hover:text-rose-500"
            >
              <XCircle className="h-4 w-4" />
            </button>
          )}
          <div className="h-4 w-px bg-gray-200"></div>
          <ChevronDown
            className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${showDropdown ? "rotate-180" : ""}`}
          />
        </div>
      </div>

      {showDropdown && (
        <div className="absolute w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-xl overflow-hidden z-110">
          <div
            className="max-h-64 overflow-y-auto overscroll-contain"
            ref={listRef}
          >
            {options.map((item, index) => (
              <div
                key={item.id}
                onMouseEnter={() => setActiveIndex(index)}
                // Use onMouseDown to prevent blur from closing dropdown before selection
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelect(item);
                }}
                className={`flex items-center justify-between px-4 py-3 cursor-pointer transition-colors border-b last:border-0 border-gray-50 ${
                  activeIndex === index
                    ? "bg-blue-50 text-blue-700"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="relative shrink-0">
                    <User
                      className={`h-5 w-5 ${activeIndex === index ? "text-blue-500" : "text-gray-400"}`}
                    />
                    {item.isEmailVerified && (
                      <CheckCircle2 className="h-2.5 w-2.5 text-green-500 absolute -top-1 -right-1 bg-white rounded-full" />
                    )}
                  </div>

                  <div className="flex flex-col overflow-hidden">
                    <span className="font-semibold text-sm leading-tight truncate flex items-center gap-1">
                      {item.fullName}
                      <span className="text-[10px] font-normal text-gray-400">
                        ({item.userName})
                      </span>
                    </span>
                    <span className="text-xs text-gray-500 truncate mt-0.5">
                      {item.emailId}
                    </span>
                    <span className="text-[9px] text-gray-400 font-mono tracking-tighter">
                      ID: {item.id}
                    </span>
                  </div>
                </div>

                <ChevronRight
                  className={`h-3 w-3 transition-opacity ${
                    activeIndex === index ? "opacity-100" : "opacity-30"
                  }`}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
