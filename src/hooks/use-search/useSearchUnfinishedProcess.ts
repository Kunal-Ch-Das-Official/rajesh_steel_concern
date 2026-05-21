import { useCallback, useEffect, useRef, useState } from "react";
import type {
  TypeSharedSearchProps,
  TypeSharedSearchResultProps,
} from "../../types/hooks/TypeHooks";
import type { TypeManufacturingStep } from "../../components/productions/production-process/ManufacturingDashboard";

export const useSearchUnfinishedProcess = ({
  data,
  setSearchQuery,
}: TypeSharedSearchProps<TypeManufacturingStep>): TypeSharedSearchResultProps<TypeManufacturingStep> => {
  const [filteredOutput, setFilteredOutput] =
    useState<TypeManufacturingStep[]>();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const filterResults = useCallback(
    (query: string) => {
      if (!query) return data;
      return data?.filter(
        (doc) =>
          doc.recordId.toLowerCase().includes(query.toLowerCase()) ||
          doc.stepName.toLocaleLowerCase().includes(query.toLowerCase()) ||
          doc.stepType.toLowerCase().includes(query.toLowerCase()) ||
          doc.productionRecord.productCatalogueRef.itemName
            .toLocaleLowerCase()
            .includes(query.toLowerCase()) ||
          doc.productionRecord.productCatalogueRef.itemMeasurement
            .toLowerCase()
            .includes(query.toLowerCase()) ||
          doc.productionRecord.purchaseOrderRel.PONumber.toLowerCase().includes(
            query.toLowerCase(),
          ) ||
          doc.productionRecord.purchaseOrderRel.orderingParty
            .toLowerCase()
            .includes(query.toLowerCase()) ||
          doc.productionRecord.purchaseOrderRel.zone
            ?.toLowerCase()
            .includes(query.toLowerCase()),
      );
    },
    [data],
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
