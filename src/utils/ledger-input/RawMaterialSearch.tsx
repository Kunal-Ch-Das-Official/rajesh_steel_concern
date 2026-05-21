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

interface RawMaterial {
  id: string;
  itemName: string;
  ratePerKg: number;
  weightPerPcs: number;
  inwardCharge: number;
}

interface RawMaterialSearchProps {
  onSelect: (item: RawMaterial) => void;
  onChange: (value: string) => void; // Added for Tally-style fresh entry
  setIsUnselected?: Dispatch<SetStateAction<boolean>>;
  value?: string;
}

export default function RawMaterialSearch({
  onSelect,
  onChange,
  setIsUnselected,
  value = "",
}: RawMaterialSearchProps) {
  const [query, setQuery] = useState(value);
  const [options, setOptions] = useState<RawMaterial[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const isSelectedRef = useRef(false);

  // Sync internal query with parent value
  useEffect(() => {
    setQuery(value);
    if (!value) {
      isSelectedRef.current = false;
      setOptions([]);
    }
  }, [value]);

  useEffect(() => {
    if (activeIndex !== -1 && listRef.current) {
      const activeElement = listRef.current.children[activeIndex] as HTMLElement;
      activeElement?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [activeIndex]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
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

    const trimmedQuery = query.trim();
    if (trimmedQuery.length < 1) {
      setOptions([]);
      setShowDropdown(false);
      return;
    }

    const controller = new AbortController();
    const fetchSuggestions = async () => {
      try {
        setLoading(true);
        const res = await apiUrl.get(
          `${envConfig.RAW_MATERIAL_LEDGER_URL}?data=${trimmedQuery}`,
          {
            signal: controller.signal,
            headers: { "Cache-Control": "no-cache", Pragma: "no-cache" },
          }
        );
        const data: RawMaterial[] = res.data || [];
        setOptions(data);
        setShowDropdown(data.length > 0);
        setActiveIndex(-1);
      } catch (err: any) {
        if (err.name !== "CanceledError") setOptions([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    const debounce = setTimeout(fetchSuggestions, 300);
    return () => {
      clearTimeout(debounce);
      controller.abort();
    };
  }, [query]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    onChange(val); // Immediately tell parent what is being typed (Fresh Entry mode)
  };

  const handleSelect = (item: RawMaterial) => {
    isSelectedRef.current = true;
    setQuery(item.itemName);
    setShowDropdown(false);
    setIsUnselected?.(false);
    onSelect(item); // Tell parent an existing item was selected
  };

  const handleClear = () => {
    setQuery("");
    onChange(""); 
    setOptions([]);
    setShowDropdown(false);
    isSelectedRef.current = false;
    setIsUnselected?.(true);
    onSelect({ id: "", itemName: "", ratePerKg: 0, weightPerPcs: 0, inwardCharge: 0 });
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
    <div className="relative w-full z-50" ref={containerRef}>
      <div className="relative group">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
          {loading ? (
            <Loader2 className="h-4 w-4 text-indigo-500 animate-spin" />
          ) : (
            <Search className="h-4 w-4 text-gray-400 group-focus-within:text-indigo-500" />
          )}
        </div>

        <input
          type="text"
          value={query}
          placeholder="Search or type new material name..."
          onKeyDown={handleKeyDown}
          autoComplete="off"
          onChange={handleInputChange}
          onFocus={() => query.length > 0 && !isSelectedRef.current && setShowDropdown(true)}
          className="w-full bg-white border border-gray-300 rounded-xl pl-10 pr-12 py-2.5 text-sm focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 shadow-sm"
        />

        <div className="absolute inset-y-0 right-0 pr-3 flex items-center gap-1.5">
          {query && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 text-gray-400 hover:text-rose-500 rounded-full hover:bg-gray-100"
            >
              <XCircle className="h-4 w-4" />
            </button>
          )}
          <div className="h-4 w-px bg-gray-200 mx-0.5"></div>
          <ChevronDown className={`h-3.5 w-3.5 text-gray-400 ${showDropdown ? "rotate-180" : ""}`} />
        </div>
      </div>

      {showDropdown && (
        <div className="absolute left-0 right-0 mt-2 bg-white border border-gray-100 rounded-2xl shadow-xl overflow-hidden z-60">
          <div className="max-h-60 overflow-y-auto" ref={listRef}>
            {options.map((item, index) => (
              <div
                key={item.id}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelect(item);
                }}
                className={`flex items-center justify-between px-4 py-3 cursor-pointer border-l-4 ${
                  activeIndex === index ? "bg-indigo-50 border-indigo-500" : "bg-transparent border-transparent"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${activeIndex === index ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-500"}`}>
                    <Package className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-gray-800">{item.itemName}</div>
                    <div className="text-[11px] text-gray-400">₹{item.ratePerKg}/kg • {item.weightPerPcs}kg/pcs</div>
                  </div>
                </div>
                <ChevronRight className={`h-4 w-4 ${activeIndex === index ? "opacity-100" : "opacity-0"} text-indigo-400`} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}