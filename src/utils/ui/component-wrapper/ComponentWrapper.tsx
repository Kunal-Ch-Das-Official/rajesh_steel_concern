import { useEffect, useRef, type SetStateAction } from "react";

interface PaginationProps {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface ComponentCardProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  desc?: string;

  // 🔍 Search props (optional)
  searchValue?: string;
  onSearchChange?: React.ChangeEventHandler<HTMLInputElement>;
  searchPlaceholder?: string;
  pagination: PaginationProps;
  setPagination: React.Dispatch<SetStateAction<PaginationProps>>;
}

const ComponentWrapper: React.FC<ComponentCardProps> = ({
  title,
  children,
  className = "",
  desc = "",
  searchValue = "",
  onSearchChange,
  searchPlaceholder = "Search users here...",
  pagination,
  setPagination,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "f") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);
  return (
    <div className={`rounded-2xl border border-gray-200 bg-white ${className}`}>
      {/* Card Header */}
      <div className="px-6 py-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Title + Description */}
        <div>
          <h3 className="text-base font-medium text-gray-800">{title}</h3>
          {desc && <p className="mt-1 text-sm text-gray-500">{desc}</p>}
        </div>

        {/* Search Bar */}
        {onSearchChange && (
          <div className="block">
            <form>
              <div className="relative">
                <span className="absolute -translate-y-1/2 pointer-events-none left-4 top-1/2">
                  <svg
                    className="fill-gray-500 "
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M3.04175 9.37363C3.04175 5.87693 5.87711 3.04199 9.37508 3.04199C12.8731 3.04199 15.7084 5.87693 15.7084 9.37363C15.7084 12.8703 12.8731 15.7053 9.37508 15.7053C5.87711 15.7053 3.04175 12.8703 3.04175 9.37363ZM9.37508 1.54199C5.04902 1.54199 1.54175 5.04817 1.54175 9.37363C1.54175 13.6991 5.04902 17.2053 9.37508 17.2053C11.2674 17.2053 13.003 16.5344 14.357 15.4176L17.177 18.238C17.4699 18.5309 17.9448 18.5309 18.2377 18.238C18.5306 17.9451 18.5306 17.4703 18.2377 17.1774L15.418 14.3573C16.5365 13.0033 17.2084 11.2669 17.2084 9.37363C17.2084 5.04817 13.7011 1.54199 9.37508 1.54199Z"
                      fill=""
                    />
                  </svg>
                </span>
                <input
                  ref={inputRef}
                  type="text"
                  id="card-search"
                  value={searchValue}
                  onChange={onSearchChange}
                  placeholder={searchPlaceholder}
                  className=" h-11 w-full rounded-lg border border-gray-200 
                  bg-transparent py-2.5 pl-12 pr-14 text-sm
                   text-gray-800 shadow-xs placeholder:text-gray-400
                    focus:border-blue-300 focus:outline-hidden
                     focus:ring focus:ring-blue-400 focus:shadow-md focus:shadow-blue-200
                    xl:w-[430px]"
                />

                <button
                  className="absolute right-2.5 top-1/2 inline-flex -translate-y-1/2
                   items-center gap-0.5 rounded-lg border border-gray-200 bg-gray-50 px-[7px]
                    py-[0.5px] text-xs -tracking-[0.2px] text-gray-500
                "
                >
                  <span className="text-lg"> ⌘ </span>
                  <span> F </span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="border-t border-gray-100 p-2">
        <div className="space-y-6">{children}</div>

        <div
          className={`flex items-center justify-between mt-6 ${
            pagination.total === 0 ? "hidden" : "visible"
          }`}
        >
          <p className="text-sm text-gray-600">
            Page {pagination.page} of {pagination.totalPages}
          </p>

          <div className="flex gap-2">
            <button
              disabled={pagination.page === 1}
              onClick={() => setPagination((p) => ({ ...p, page: p.page - 1 }))}
              className="px-3 py-1.5 text-sm rounded-lg border border-blue-600
               text-blue-600 disabled:opacity-50 cursor-pointer"
            >
              Previous
            </button>

            <button
              disabled={pagination.page === pagination.totalPages}
              onClick={() => setPagination((p) => ({ ...p, page: p.page + 1 }))}
              className="px-3 py-1.5 text-sm rounded-lg border border-blue-600
               text-blue-600 disabled:opacity-50 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComponentWrapper;
