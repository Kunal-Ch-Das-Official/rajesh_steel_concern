import { useCallback, useEffect, useRef, useState } from "react";
import type {
  TypeSharedSearchProps,
  TypeSharedSearchResultProps,
} from "../../types/hooks/TypeHooks";
import type { TypeTenderCostingSheets } from "../../types/api-response/TypeApiResponse";

export const useSearchTenderCosting = ({
  data,
  setSearchQuery,
}: TypeSharedSearchProps<TypeTenderCostingSheets>): TypeSharedSearchResultProps<TypeTenderCostingSheets> => {
  const [filteredOutput, setFilteredOutput] =
    useState<TypeTenderCostingSheets[]>();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const filterResults = useCallback(
    (query: string) => {
      if (!query) return data;
      return data?.filter(
        (doc) =>
          doc.costingFor.toLowerCase().includes(query.toLowerCase()) ||
          doc.approvedBy?.toLocaleLowerCase().includes(query.toLowerCase())
      );
    },
    [data]
  );

  const getSearchInput: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const query = e.target.value;
    setSearchQuery(query);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      setFilteredOutput(filterResults(query));
    }, 300);
  };

  useEffect(() => {
    setFilteredOutput(data);
  }, [data]);

  return { filteredOutput, getSearchInput };
};
