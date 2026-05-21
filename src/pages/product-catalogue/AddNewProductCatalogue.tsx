import React, { useState } from "react";
import AddNewProductsForm from "../../components/products-listing/AddNewProductsForm";
import type { TypeSingleUploadInput } from "../../types/component-types/TypeComponentProps";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import { toast } from "react-toastify";
import { useNavigate } from "react-router";

const AddNewProductCatalogue: React.FC = () => {
  const navigate = useNavigate();
  const [selectedFile, setSelectedFile] =
    useState<TypeSingleUploadInput | null>(null);
  const [productName, setProductName] = useState<string>("");
  const [measurements, setMeasurements] = useState<string>("");
  const [productWeight, setProductWeight] = useState<number>(0);
  const [productDescription, setProductDescription] = useState<string>("");

  const handleAddProduct = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const catalogueData = new FormData();

    catalogueData.append("itemName", productName);
    catalogueData.append("itemPhoto", selectedFile?.file as Blob);
    catalogueData.append("itemDescription", productDescription);
    catalogueData.append("itemMeasurement", measurements);
    catalogueData.append("itemWeight", String(productWeight));

    try {
      const response = await apiUrl.post(
        envConfig.ADD_PRODUCT_CATALOGUE_URL,
        catalogueData,
        {
          withCredentials: true,
        },
      );

      if (!response.data) {
        toast.error(
          <div>
            <strong className="text-rose-600">Failed!</strong>
            <p className="text-xs text-gray-500">
              An unexpected error occurred, Please try again.
            </p>
          </div>,
        );
      } else {
        navigate("/manage-product-catalogue");
        toast.success(
          <div>
            <strong className="text-green-600">{response.data.message}</strong>
            <p className="text-xs text-gray-500">{response.data.details}</p>
          </div>,
        );
        setSelectedFile(null);
        setProductDescription("");
        (event.target as HTMLFormElement).reset();
      }
    } catch (error: unknown) {
      InternalErrorRes(error);
    }
  };

  const pageMetaData = [
    {
      pageName: "Upload product",
      pageUrl: "/add-product-catalogue",
    },
  ];

  return (
    <main>
      <PrivateBreadCrumb pageMeta={pageMetaData} pageTitle={""} />
      <AddNewProductsForm
        handleFormSubmit={handleAddProduct}
        selectedFile={selectedFile}
        setSelectedFile={setSelectedFile}
        setProductName={setProductName}
        setMeasurements={setMeasurements}
        setProductWeight={setProductWeight}
        productDescription={productDescription}
        setProductDescription={setProductDescription}
      />
    </main>
  );
};

export default AddNewProductCatalogue;
