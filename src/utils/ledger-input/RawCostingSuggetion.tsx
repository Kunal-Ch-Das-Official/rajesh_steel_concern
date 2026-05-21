import {
  useEffect,
  useState,
  useRef,
  type KeyboardEvent,
  type Dispatch,
  type SetStateAction,
} from "react";
import {
  Loader2,
  Package,
  ChevronRight,
  XCircle,
  ChevronDown,
  Search,
} from "lucide-react";
import envConfig from "../../config/envConfig";
import apiUrl from "../../apis/apiUrl";

export interface TypeRawCostingLedger {
  id: string;
  requiredRawItems: {
    id?: string;
    itemName: string;
    ratePerKg: string;
    weightPerPcs: string;
    inwardCarriageCost: string;
    createdAt: string | Date;
    updatedAt: string | Date;
    isRemoved: boolean;
  }[];
  itemDescription: string;
  makingCharges: {
    cause: string;
    rate: string;
  }[];
  inwardCarriage: {
    weight: string;
    rate: string;
  }[];
  salesPromotion: string;
  profitMargin: string;
  freightCharges: {
    consignee: string;
    rate: string;
    totalQty: string;
    quantityType: "KG" | "PCS";
  }[];
  gstCharges: string;
}

export default function RawCostingSuggestion({
  onSelect,
  setIsUnselected,
}: {
  onSelect: (item: TypeRawCostingLedger) => void;
  setIsUnselected: Dispatch<SetStateAction<boolean>>;
}) {
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState<TypeRawCostingLedger[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const isSelectedRef = useRef(false);

  // 1. Fixed: Scroll logic with "smooth" behavior and "nearest" block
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

  // Handle click outside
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
          envConfig.RAW_MATERIAL_COSTING_LEDGER_URL,
          {
            params: { data: query },
            signal: controller.signal,
          },
        );
        const data: TypeRawCostingLedger[] = res.data;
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

  const handleSelect = (item: TypeRawCostingLedger) => {
    isSelectedRef.current = true;
    setQuery(item.itemDescription);
    setShowDropdown(false);
    setIsUnselected(false); // Item selected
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
      className={`relative w-full max-w-full font-sans ${showDropdown ? "z-100" : "z-10"}`}
      ref={containerRef}
    >
      <div className="relative group">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
          {loading ? (
            <Loader2 className="h-4 w-4 text-indigo-500 animate-spin" />
          ) : (
            <Search className="h-4 w-4 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
          )}
        </div>

        <input
          type="text"
          value={query}
          placeholder="Get costing sheet suggestions..."
          onKeyDown={handleKeyDown}
          autoComplete="off"
          onChange={(e) => {
            setQuery(e.target.value);
            if (isSelectedRef.current) {
              isSelectedRef.current = false;
              setIsUnselected(true); // Input changed after selection
            }
          }}
          onFocus={() =>
            query.length > 0 && !isSelectedRef.current && setShowDropdown(true)
          }
          className="w-full bg-white border border-gray-300 rounded-xl pl-10 pr-12 py-2.5 text-sm transition-all duration-200 
                     focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 shadow-sm"
        />

        <div className="absolute inset-y-0 right-0 pr-3 flex items-center gap-1.5">
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setOptions([]);
                setShowDropdown(false);
                setIsUnselected(true); // Reset state
              }}
              className="cursor-pointer p-1 text-gray-400 hover:text-rose-500 transition-colors rounded-full hover:bg-gray-100"
            >
              <XCircle className="h-4 w-4" />
            </button>
          )}
          <div className="h-4 w-px bg-gray-200 mx-0.5"></div>
          <ChevronDown
            className={`h-3.5 w-3.5 text-gray-400 transition-transform duration-300 ${
              showDropdown ? "rotate-180" : ""
            }`}
          />
        </div>
      </div>

      {showDropdown && (
        <div className="absolute left-0 right-0 mt-2 bg-white border border-gray-100 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] overflow-hidden z-110">
          <div
            className="max-h-80 overflow-y-auto overscroll-contain"
            ref={listRef}
          >
            {options.map((item, index) => (
              <div
                key={item.id}
                onMouseEnter={() => setActiveIndex(index)}
                // Fixed: onMouseDown prevents selection failure on scroll/blur
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelect(item);
                }}
                className={`flex items-center justify-between px-4 py-3 cursor-pointer transition-all duration-150 border-l-4
                  ${
                    activeIndex === index
                      ? "bg-indigo-50/80 border-indigo-500 translate-x-0.5"
                      : "bg-transparent border-transparent text-gray-600 hover:bg-gray-50"
                  }
                `}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-lg transition-colors ${
                      activeIndex === index
                        ? "bg-indigo-600 text-white"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    <Package className="h-4 w-4" />
                  </div>

                  <div>
                    <div className="font-semibold text-sm text-gray-800 leading-tight">
                      {item.itemDescription}
                    </div>

                    <div className="text-[11px] text-gray-400 mt-1">
                      {item.requiredRawItems.length} raw materials • Margin:{" "}
                      {item.profitMargin}%
                    </div>
                  </div>
                </div>

                <ChevronRight
                  className={`h-4 w-4 transition-opacity ${
                    activeIndex === index ? "opacity-100" : "opacity-30"
                  } text-indigo-400`}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
