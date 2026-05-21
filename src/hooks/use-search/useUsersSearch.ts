import { useCallback, useEffect, useState } from "react";
import type {
  TypeSharedSearchProps,
  TypeSharedSearchResultProps,
} from "../../types/hooks/TypeHooks";
import type { TypeUserData } from "../../types/api-response/TypeApiResponse";

export const useSearchClients = ({
  data,
  setSearchQuery,
}: TypeSharedSearchProps<TypeUserData>): TypeSharedSearchResultProps<TypeUserData> => {
  const [filteredOutput, setFilteredOutput] = useState<
    TypeUserData[] | undefined
  >([]);
  const [searchQuery, setSearchQueryInternal] = useState<string>("");

  const filterResults = useCallback(
    (query: string) => {
      if (!data) return []; // Return empty array if data is undefined
      if (!query) return data; // If no query, return full list
      return data.filter(
        (detail) =>
          detail.userName.toLowerCase().includes(query.toLowerCase()) ||
          detail.emailId.toLowerCase().includes(query.toLowerCase()) ||
          detail.fullName.toLowerCase().includes(query.toLowerCase()) ||
          detail.role.toLowerCase().includes(query.toLowerCase())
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
