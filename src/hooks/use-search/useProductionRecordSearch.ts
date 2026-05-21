import { useCallback, useEffect, useState } from "react";
import type {
  TypeSharedSearchProps,
  TypeSharedSearchResultProps,
} from "../../types/hooks/TypeHooks";
import type { TypeProductionRecordResponse } from "../../types/api-response/TypeApiResponse";

export const useProductionRecordSearch = ({
  data,
  setSearchQuery,
}: TypeSharedSearchProps<TypeProductionRecordResponse>): TypeSharedSearchResultProps<TypeProductionRecordResponse> => {
  const [filteredOutput, setFilteredOutput] = useState<
    TypeProductionRecordResponse[] | undefined
  >([]);
  const [searchQuery, setSearchQueryInternal] = useState<string>("");

  const filterResults = useCallback(
    (query: string) => {
      if (!data) return []; // Return empty array if data is undefined
      if (!query) return data; // If no query, return full list
      return data.filter(
        (detail) =>
          detail.productCatalogueRef.itemName
            .toLowerCase()
            .includes(query.toLowerCase()) ||
          detail.purchaseOrderRel.orderingParty
            .toLowerCase()
            .includes(query.toLowerCase()) ||
          detail.purchaseOrderRel.zone
            .toLowerCase()
            .includes(query.toLowerCase()) ||
          detail.purchaseOrderId.toLowerCase().includes(query.toLowerCase()) ||
          detail.catalogueId.toLowerCase().includes(query.toLowerCase()) ||
          detail.startDate.toLowerCase().includes(query.toLowerCase())
      );
    },
    [data]
  );

  const debouncedSearch = useCallback(
    (query: string) => {
      let timeoutId: ReturnType<typeof setTimeout> | null = null;

      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      timeoutId = setTimeout(() => {
        setFilteredOutput(filterResults(query));
      }, 300);
    },
    [filterResults]
  );

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setFilteredOutput(filterResults(searchQuery));
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchQuery, filterResults]);

  const getSearchInput: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const userSearchQuery = e.target.value;
    setSearchQueryInternal(userSearchQuery);
    setSearchQuery(userSearchQuery); // Update external searchQuery state
    debouncedSearch(userSearchQuery);
  };

  return { filteredOutput, getSearchInput };
};
