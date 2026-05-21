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
} from "lucide-react";
import envConfig from "../../config/envConfig";
import apiUrl from "../../apis/apiUrl";

export interface TypeProductCatalogueSuggestion {
  id: string;
  itemName: string;
  itemDescription: string;
  itemMeasurement: string;
  currentStock: string;
  itemPhoto?: {
    publicId: string;
    accessUrl: string;
  } | null;
}

interface ProductCatalogueProps {
  onSelect: (item: TypeProductCatalogueSuggestion) => void;
  setIsUnselected: Dispatch<SetStateAction<boolean>>;
  inputLabel: string;
  isRequired?: boolean;
  fieldId?: string;
  placeHolderText?: string;
}

export default function ProductCatalogueSuggestion({
  onSelect,
  setIsUnselected,
  inputLabel,
  isRequired,
  fieldId,
  placeHolderText,
}: ProductCatalogueProps) {
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState<TypeProductCatalogueSuggestion[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const isSelectedRef = useRef(false);

  // 1. Scroll Active Item into View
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
          envConfig.PRODUCT_CATALOGUE_LEDGER_URL,
          {
            params: { data: query },
            signal: controller.signal,
          },
        );

        console.log("res.data", res.data)
        const data: TypeProductCatalogueSuggestion[] = res.data;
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

  const handleSelect = (item: TypeProductCatalogueSuggestion) => {
    isSelectedRef.current = true;
    setQuery(item.itemName);
    setShowDropdown(false);
    setIsUnselected(false);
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
          onKeyDown={handleKeyDown}
          onChange={(e) => {
            const value = e.target.value;
            setQuery(value);
            if (isSelectedRef.current) {
              isSelectedRef.current = false;
              setIsUnselected(true);
            }
          }}
          onFocus={() =>
            query.length > 0 && !isSelectedRef.current && setShowDropdown(true)
          }
          autoComplete="off"
          className="bg-white border border-gray-300 text-gray-900 
            rounded-lg focus:outline-none focus:shadow-sm focus:shadow-blue-300 
            focus:border-blue-400 block w-full p-2 text-sm"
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
                setIsUnselected(true);
              }}
              className="cursor-pointer text-gray-400 hover:text-rose-500 transition-colors"
            >
              <XCircle className="h-4 w-4" />
            </button>
          )}
          <div className="h-4 w-px bg-gray-200"></div>
          <ChevronDown
            className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${
              showDropdown ? "rotate-180" : ""
            }`}
          />
        </div>
      </div>

      {showDropdown && (
        <div
          className="absolute left-0 right-0 mt-1 bg-white border border-gray-200
          rounded-lg shadow-2xl z-110 overflow-hidden"
        >
          <div
            className="max-h-60 overflow-y-auto overscroll-contain"
            ref={listRef}
          >
            {options.map((item, index) => (
              <div
                key={item.id}
                onMouseDown={(e) => {
                  e.preventDefault(); // Prevents blur before click
                  handleSelect(item);
                }}
                onMouseEnter={() => setActiveIndex(index)}
                className={`flex items-center justify-between px-4 py-3 cursor-pointer 
                  transition-colors border-b last:border-0 border-gray-50
                  ${
                    activeIndex === index
                      ? "bg-blue-50 text-blue-700"
                      : "bg-white text-gray-700 hover:bg-gray-50"
                  }
                `}
              >
                <div className="flex items-center gap-3">
                  <Package
                    className={`h-4 w-4 ${
                      activeIndex === index ? "text-blue-500" : "text-gray-400"
                    }`}
                  />
                  <div>
                    <div className="font-semibold text-sm">{item.itemName}</div>
                    <div className="text-[10px] opacity-70 uppercase tracking-wider">
                      {item.itemMeasurement} • Stock: {item.currentStock}
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-3 w-3 opacity-50" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
