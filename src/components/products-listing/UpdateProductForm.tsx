import React, { type Dispatch, type SetStateAction } from "react";
import SingleFileUpload from "../../utils/ui/form-utils/file-input/SingleFileUpload";
import type { TypeSingleUploadInput } from "../../types/component-types/TypeComponentProps";
import TextInput from "../../utils/ui/form-utils/inputs/TextInput";
import TextEditor from "../../utils/ui/form-utils/inputs/TextEditor";
import ThemeBtn from "../../utils/ui/buttons/ThemeBtn";
import { SlBookOpen } from "react-icons/sl";
import NumberInput from "../../utils/ui/form-utils/inputs/NumberInput";

interface TypeAddNewProductsFormProps {
  selectedFile: TypeSingleUploadInput | null;
  setSelectedFile: Dispatch<SetStateAction<TypeSingleUploadInput | null>>;
  defaultProductName: string | undefined;
  setProductName: Dispatch<SetStateAction<string>>;
  defaultMeasurements: string | undefined;
  setMeasurements: Dispatch<SetStateAction<string>>;
  defaultProductWeight: number;
  setProductWeight: Dispatch<SetStateAction<number>>;
  productDescription: string;
  setProductDescription: Dispatch<SetStateAction<string>>;
  handleFormSubmit: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
}

const UpdateProductForm: React.FC<TypeAddNewProductsFormProps> = ({
  selectedFile,
  setSelectedFile,
  defaultProductName,
  setProductName,
  defaultMeasurements,
  setMeasurements,
  defaultProductWeight,
  setProductWeight,
  productDescription,
  setProductDescription,
  handleFormSubmit,
}) => {
  return (
    <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-lg p-0 md:p-8 space-y-6">
      {/* Header */}
      <header className="border-b border-gray-200 shadow pb-4">
        <h2 className="text-xl font-semibold text-gray-800">Update This Catalogue</h2>
        <p className="text-sm text-gray-500">
          Fill in product details, measurements, and supporting files
        </p>
      </header>

      <form onSubmit={handleFormSubmit}>
        {/* File Upload */}
        <section className="bg-gray-50 rounded-xl p-4">
          <h3 className="text-sm font-medium text-gray-700 mb-3">
            Product File / Image
          </h3>
          <SingleFileUpload
            selectedFile={selectedFile}
            setSelectedFile={setSelectedFile}
            accept="image/*"
          />
        </section>

        <div id="add_item_name">
          <TextInput
            inputLabel="Product Name"
            defaultText={defaultProductName}
            textValue={setProductName}
            placeHolderText="e.g. Axle Bearing Collar"
            isRequired={true}
            fieldId="add_item_name_fields"
          />
        </div>

        {/* Name & Measurements */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 px-2">
          <div id="update_item_weight">
            <NumberInput
              inputLabel="Product Weight (Kgs)"
              defaultNumber={defaultProductWeight}
              numberValue={setProductWeight}
              placeHolderText="Enter the specific weight."
              isRequired={true}
              fieldId="update_item_weight_fields"
            />
          </div>

          <div id="add_item_measurements">
            <TextInput
              inputLabel="Product Measurements"
              defaultText={defaultMeasurements}
              textValue={setMeasurements}
              placeHolderText="e.g. Ø25 × 40 mm"
              isRequired={true}
              fieldId="add_item_measurements_fields"
            />
            <p className="mt-1 text-xs text-gray-500">
              Mention dimensions clearly (Diameter × Length, units recommended)
            </p>
          </div>
        </section>

        {/* Description */}
        <section className="bg-gray-50 rounded-xl p-4">
          <TextEditor
            editorLabel="Product Description"
            textInputHeight={"300px"}
            eventValue={productDescription}
            eventHandler={setProductDescription}
          />
        </section>

        <section className="px-2">
          <ThemeBtn
            btnType="submit"
            handleBtnClick={undefined}
            btnText="Update Catalogue"
            iconsLogo={<SlBookOpen className="text-lg" />}
          />
        </section>
      </form>
    </div>
  );
};

export default UpdateProductForm;
