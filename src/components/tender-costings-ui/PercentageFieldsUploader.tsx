import React, { type Dispatch, type SetStateAction } from "react";
import NumberInput from "../../utils/ui/form-utils/inputs/NumberInput";

interface TypePercentageFieldsUploaderProps {
  gstCharges: number;
  setGstCharges: Dispatch<SetStateAction<number>>;
  salesPromotion: number;
  setSalesPromotion: Dispatch<SetStateAction<number>>;
  profitMargin: number;
  setProfitMargin: Dispatch<SetStateAction<number>>;
}

const PercentageFieldsUploader: React.FC<TypePercentageFieldsUploaderProps> = ({
  gstCharges,
  setGstCharges,
  salesPromotion,
  setSalesPromotion,
  profitMargin,
  setProfitMargin
}) => {
  return (
    <section>
      <section className="grid md:grid-cols-3 gap-8 bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-2xl shadow-slate-200/50">
        <NumberInput
          placeHolderText="Add GST Percent"
          inputLabel="GST Rate (%)"
          fieldId="gst"
          number={Number(gstCharges)}
          defaultNumber={Number(gstCharges)}
          numberValue={setGstCharges}
          isRequired
        />
        <NumberInput
          placeHolderText=""
          inputLabel="Sales Promotion (%)"
          fieldId="sp"
          number={Number(salesPromotion)}
          defaultNumber={salesPromotion}
          numberValue={setSalesPromotion}
          isRequired
        />
        <NumberInput
          placeHolderText=" "
          inputLabel="Profit Margin (%)"
          fieldId="pm"
          number={Number(profitMargin)}
          defaultNumber={profitMargin}
          numberValue={setProfitMargin}
          isRequired
        />
      </section>
    </section>
  );
};

export default PercentageFieldsUploader;
