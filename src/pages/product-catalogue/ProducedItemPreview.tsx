import React, { useEffect, useState } from "react";
import PreviewProduct from "../../components/products-listing/PreviewProduct";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";
import { useParams } from "react-router";
import type { TypeProductCatalogue } from "../../types/api-response/TypeApiResponse";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import { toast } from "react-toastify";

const ProducedItemPreview: React.FC = () => {
  const { productId } = useParams<{ productId?: string }>();

  const [productCatalogue, setProductCatalogue] =
    useState<TypeProductCatalogue | null>(null);

  useEffect(() => {
    const fetchProductCatalogue = async () => {
      const response = await apiUrl.get(
        `${envConfig.PREVIEW_PRODUCT_CATALOGUE_URL}/${productId}`,
        {
          withCredentials: true,
        }
      );

      if (!response) {
        toast.error(
          <div>
            <strong className="text-rose-600">Failed!</strong>
            <p className="text-xs text-gray-500">
              An unexpected error occurred, Please try again.
            </p>
          </div>
        );
      } else {
        setProductCatalogue(response.data);
      }
    };

    fetchProductCatalogue();
  }, [productId]);

  const pageMetaData = [
    {
      pageName: "Manage all",
      pageUrl: "/manage-product-catalogue",
    },
    {
      pageName: "Preview product",
      pageUrl: `/preview-catalogue/${productId}`,
    },
  ];

  return (
    <main>
      <PrivateBreadCrumb pageMeta={pageMetaData} pageTitle="" />
      {productCatalogue ? (
        <PreviewProduct item={productCatalogue} />
      ) : (
        <p>Loading......</p>
      )}
    </main>
  );
};

export default ProducedItemPreview;
