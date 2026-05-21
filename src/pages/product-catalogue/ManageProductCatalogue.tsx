import React, { useCallback, useEffect, useState } from "react";
import ProducedItemsList from "../../components/products-listing/ProducedItemsList";
import type { TypeProductCatalogue } from "../../types/api-response/TypeApiResponse";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import { useCatalogueSearch } from "../../hooks/use-search/useCatalogueSearch";
import ComponentWrapper from "../../utils/ui/component-wrapper/ComponentWrapper";
import Confirmation from "../../utils/ui/modals/Confirmation";
import { toast } from "react-toastify";
import Spinner from "../../utils/ui/spinner/Spinner";

const ManageProductCatalogue: React.FC = () => {
  const [allListedProducts, setAllListedProducts] = useState<
    TypeProductCatalogue[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRemove, setIsRemove] = useState<string | null>(null);

  const [searchCatalogue, setSearchCatalogue] = useState("");

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  /* ---------------- FETCH PRODUCTS ---------------- */
  const fetchAllListedProducts = useCallback(async () => {
    try {
      setIsLoading(true);

      const response = await apiUrl.get(envConfig.FETCH_PRODUCT_CATALOGUE_URL, {
        params: {
          page: pagination.page,
          limit: pagination.limit,
        },
        withCredentials: true,
      });

      const { data, pagination: pageInfo } = response.data;

      if (!Array.isArray(data)) {
        throw new Error("Invalid API response");
      }

      setAllListedProducts(data);
      setPagination(pageInfo);
    } catch (error) {
      InternalErrorRes(error);
    } finally {
      setIsLoading(false);
    }
  }, [pagination.page, pagination.limit]);

  useEffect(() => {
    fetchAllListedProducts();
  }, [fetchAllListedProducts, isRemove]);

  /* ---------------- SEARCH ---------------- */
  const { filteredOutput, getSearchInput } = useCatalogueSearch({
    data: allListedProducts,
    setSearchQuery: setSearchCatalogue,
  });

  const documentsToRender = filteredOutput ?? allListedProducts;

  const pageMetaData = [
    {
      pageName: "Manage all",
      pageUrl: "/manage-product-catalogue",
    },
  ];

  const handleRemoveAlert = (id: string) => {
    setIsRemove(id);
  };

  const handleConfirmRemoveCatalogue = async () => {
    try {
      const response = await apiUrl.post(
        `${envConfig.REMOVE_TEMPORARY_PRODUCT_CATALOGUE_URL}/${isRemove}`,
        {},
        {
          withCredentials: true,
        }
      );

      if (!response.data) {
        throw new Error(
          "Something went wrong, Please try again later or contact to support."
        );
      } else {
        toast.success(
          <div>
            <strong className="text-green-600">{response.data.message}</strong>
            <p className="text-xs text-gray-500">{response.data.details}</p>
          </div>
        );
      }
    } catch (error: unknown) {
      InternalErrorRes(error);
    } finally {
      setIsRemove(null);
    }
  };

  return (
    <main>
      {isRemove !== null && (
        <Confirmation
          popupTitle="Remove Tender Document?"
          popupDetails="This document will be removed from the tender list."
          mountUnmount
          setMountUnmount={() => setIsRemove(null)}
          confirmBtnColor="bg-rose-600 border-rose-600 border rounded-lg 
            text-white hover:text-rose-600 hover:bg-white cursor-pointer"
          confirmBtnText="Remove"
          cancelBtnColor="bg-white border-gray-300 border rounded-lg 
            text-gray-600 hover:text-white hover:bg-gray-500 cursor-pointer"
          cancelBtnText="Cancel"
          confirmHandler={handleConfirmRemoveCatalogue}
        />
      )}

      <PrivateBreadCrumb
        pageMeta={pageMetaData}
        pageTitle="Manage All Listed Products"
      />

      <ComponentWrapper
        title="Product Catalogue"
        desc="Manage all listed products"
        searchValue={searchCatalogue}
        onSearchChange={getSearchInput}
        pagination={pagination}
        setPagination={setPagination}
      >
        {isLoading ? (
          <Spinner />
        ) : (
          <ProducedItemsList
            items={documentsToRender}
            onDelete={handleRemoveAlert}
          />
        )}
      </ComponentWrapper>
    </main>
  );
};

export default ManageProductCatalogue;
