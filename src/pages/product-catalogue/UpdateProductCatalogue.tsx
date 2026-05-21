import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { toast } from "react-toastify";

import UpdateProductForm from "../../components/products-listing/UpdateProductForm";
import type { TypeProductCatalogue } from "../../types/api-response/TypeApiResponse";
import type { TypeSingleUploadInput } from "../../types/component-types/TypeComponentProps";

import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";

const UpdateProductCatalogue: React.FC = () => {
  const { productId } = useParams<{ productId?: string }>();
  const navigate = useNavigate()

  const [selectedFile, setSelectedFile] =
    useState<TypeSingleUploadInput | null>(null);

  const [productName, setProductName] = useState("");
  const [measurements, setMeasurements] = useState("");
  const [productWeight, setProductWeight] = useState<number>(0);
  const [productDescription, setProductDescription] = useState("");

  const [productCatalogue, setProductCatalogue] =
    useState<TypeProductCatalogue | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  /* ---------------- FETCH PRODUCT ---------------- */
  useEffect(() => {
    if (!productId) return;

    const fetchProductCatalogue = async () => {
      try {
        setIsLoading(true);

        const response = await apiUrl.get(
          `${envConfig.PREVIEW_PRODUCT_CATALOGUE_URL}/${productId}`,
          { withCredentials: true },
        );

        const result = response.data as TypeProductCatalogue;

        setProductCatalogue(result);

        setProductName(result.itemName ?? "");
        setMeasurements(result.itemMeasurement ?? "");
        setProductWeight(result.itemWeight ?? 0);
        setProductDescription(result.itemDescription ?? "");

        if (result.itemPhoto?.accessUrl) {
          setSelectedFile({
            file: null,
            previewUrl: result.itemPhoto.accessUrl,
          });
        }
      } catch (error) {
        InternalErrorRes(error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProductCatalogue();
  }, [productId]);

  /* ---------------- UPDATE ---------------- */
  const handleFormUpdate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!productId) return;

    const catalogueData = new FormData();

    catalogueData.append("itemName", productName);
    catalogueData.append("itemDescription", productDescription);
    catalogueData.append("itemMeasurement", measurements);
    catalogueData.append("itemWeight", String(productWeight));

    /* ✅ Append file ONLY if user selected a new one */
    if (selectedFile?.file) {
      catalogueData.append("itemPhoto", selectedFile.file);
    }

    try {
      const response = await apiUrl.patch(
        `${envConfig.UPDATE_PRODUCT_CATALOGUE_URL}/${productId}`,
        catalogueData,
        { withCredentials: true },
      );


      if(!response.data){
              toast.error(
        <div>
          <strong className="text-red-600">Something went wrong.</strong>
          <p className="text-xs text-gray-500">Can't communicate with backend. try again or contact to support.</p>
        </div>,
      );
      }else{
        navigate('/manage-product-catalogue')
      toast.success(
        <div>
          <strong className="text-green-600">{response.data.message}</strong>
          <p className="text-xs text-gray-500">{response.data.details}</p>
        </div>,
      );

      }
      if (selectedFile?.file && selectedFile.previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(selectedFile.previewUrl);
      }
    } catch (error: unknown) {
      InternalErrorRes(error);
    }
  };

  if (isLoading) return <p>Loading...</p>;
  if (!productCatalogue) return <p>Product not found</p>;

  const pageMetaData = [
    {
      pageName: "Manage all",
      pageUrl: "/manage-product-catalogue",
    },
    {
      pageName: "Update product",
      pageUrl: `/update-catalogue/${productId}`,
    },
  ];

  return (
    <main>
      <PrivateBreadCrumb pageMeta={pageMetaData} pageTitle="" />

      <UpdateProductForm
        selectedFile={selectedFile}
        setSelectedFile={setSelectedFile}
        defaultProductName={productName}
        setProductName={setProductName}
        defaultMeasurements={measurements}
        setMeasurements={setMeasurements}
        defaultProductWeight={productWeight}
        setProductWeight={setProductWeight}
        productDescription={productDescription}
        setProductDescription={setProductDescription}
        handleFormSubmit={handleFormUpdate}
      />
    </main>
  );
};

export default UpdateProductCatalogue;
