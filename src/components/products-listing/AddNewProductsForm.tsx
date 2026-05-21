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
  setProductName: Dispatch<SetStateAction<string>>;
  setMeasurements: Dispatch<SetStateAction<string>>;
  setProductWeight: Dispatch<SetStateAction<number>>;
  productDescription: string;
  setProductDescription: Dispatch<SetStateAction<string>>;
  handleFormSubmit: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
}

const AddNewProductsForm: React.FC<TypeAddNewProductsFormProps> = ({
  selectedFile,
  setSelectedFile,
  setProductName,
  setMeasurements,
  setProductWeight,
  productDescription,
  setProductDescription,
  handleFormSubmit,
}) => {
  return (
    <div className="w-full max-w-5xl mx-auto bg-white rounded-xl md:rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Header - Left Aligned */}
      <header className="px-4 py-5 sm:px-6 md:px-8 border-b border-gray-100 bg-gray-50/30">
        <h2 className="text-lg md:text-xl font-bold text-gray-800">
          Add New Product
        </h2>
        <p className="text-xs md:text-sm text-gray-500 mt-1">
          Provide product details and technical specifications for the
          catalogue.
        </p>
      </header>

      <form onSubmit={handleFormSubmit} className="p-4 sm:p-6 md:p-8 space-y-8">
        {/* File Upload Section */}
        <section className="space-y-3">
          <label className="text-sm font-semibold text-gray-700 block">
            Product Image / Technical Drawing
          </label>
          <div className="bg-gray-50/50 rounded-xl border border-dashed border-gray-300 p-2 md:p-4">
            <SingleFileUpload
              selectedFile={selectedFile}
              setSelectedFile={setSelectedFile}
              accept="image/*"
            />
          </div>
        </section>

        {/* Basic Info */}
        <div className="space-y-6">
          <div id="add_item_name">
            <TextInput
              inputLabel="Product Name"
              defaultText={undefined}
              textValue={setProductName}
              placeHolderText="e.g. Axle Bearing Collar"
              isRequired={true}
              fieldId="add_item_name_fields"
            />
          </div>

          {/* Grid for Weight & Measurements */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div id="add_item_weight">
              <NumberInput
                inputLabel="Product Weight (Kgs)"
                defaultNumber={undefined}
                numberValue={setProductWeight}
                placeHolderText="0.00"
                isRequired={true}
                fieldId="add_item_weight_fields"
              />
            </div>

            <div id="add_item_measurements">
              <TextInput
                inputLabel="Product Measurements"
                defaultText={undefined}
                textValue={setMeasurements}
                placeHolderText="e.g. Ø25 × 40 mm"
                isRequired={true}
                fieldId="add_item_measurements_fields"
              />
              <p className="mt-1.5 text-[11px] md:text-xs text-gray-400 leading-relaxed">
                Include dimensions (Diameter × Length) with units.
              </p>
            </div>
          </div>
        </div>

        {/* Detailed Description */}
        <section className="space-y-3">
          <label className="text-sm font-semibold text-gray-700 block">
            Technical Description
          </label>
          <div className="rounded-xl overflow-hidden border border-gray-200">
            <TextEditor
              editorLabel="" // Label handled by section label for cleaner UI
              textInputHeight={"300px"}
              eventValue={productDescription}
              eventHandler={setProductDescription}
            />
          </div>
        </section>

        {/* Submit Actions */}
        <footer className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row justify-end">
          <div className="w-full sm:w-auto min-w-[200px]">
            <ThemeBtn
              btnType="submit"
              handleBtnClick={undefined}
              btnText="Upload Product"
              iconsLogo={<SlBookOpen className="text-lg" />}
            />
          </div>
        </footer>
      </form>
    </div>
  );
};

export default AddNewProductsForm;
