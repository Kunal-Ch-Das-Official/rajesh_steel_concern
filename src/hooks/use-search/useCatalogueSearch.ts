import { useCallback, useEffect, useRef, useState } from "react";
import type {
  TypeSharedSearchProps,
  TypeSharedSearchResultProps,
} from "../../types/hooks/TypeHooks";
import type { TypeProductCatalogue } from "../../types/api-response/TypeApiResponse";

export const useCatalogueSearch = ({
  data,
  setSearchQuery,
}: TypeSharedSearchProps<TypeProductCatalogue>): TypeSharedSearchResultProps<TypeProductCatalogue> => {
  const [filteredOutput, setFilteredOutput] =
    useState<TypeProductCatalogue[]>();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const filterResults = useCallback(
    (query: string) => {
      if (!query) return data;
      return data?.filter(
        (doc) =>
          doc.itemName.toLowerCase().includes(query.toLowerCase()) ||
          doc.itemDescription.toLowerCase().includes(query.toLowerCase()) ||
          doc.itemMeasurement.toLowerCase().includes(query.toLowerCase())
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
