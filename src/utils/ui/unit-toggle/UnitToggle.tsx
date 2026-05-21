import React from "react";

// Updated type to include SET
type UnitType = "KG" | "PCS" | "SET" | string;

interface UnitToggleProps {
  value: UnitType;
  onChange: (value: UnitType) => void;
  label?: string;
  isRequired?: boolean;
}

const UnitToggle: React.FC<UnitToggleProps> = ({
  value,
  onChange,
  label = "Unit",
  isRequired = false,
}) => {
  // Define our options for easy mapping
  const options: { label: string; value: UnitType }[] = [
    { label: "Pieces", value: "PCS" },
    { label: "Sets", value: "SET" },
    { label: "Kg's", value: "KG" },
  ];

  // Calculate the index for the sliding background
  const activeIndex = options.findIndex((opt) => opt.value === value);

  return (
    <div className="flex flex-col gap-1.5">
      {/* Refined Label */}
      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 ml-1">
        {label} {isRequired && <span className="text-rose-500">*</span>}
      </label>

      {/* Segmented Control Container */}
      <div className="relative flex items-center bg-slate-100 p-1 rounded-xl w-60 h-11 border border-slate-200 shadow-inner">
        {/* Animated Sliding Highlight */}
        <div
          className="absolute h-9 rounded-lg bg-white shadow-sm border border-slate-200 transition-all duration-300 ease-out"
          style={{
            width: "calc(33.33% - 4px)",
            transform: `translateX(${activeIndex * 100}%)`,
          }}
        />

        {/* Option Buttons */}
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`relative z-10 flex-1 text-center text-xs font-bold transition-colors duration-200 cursor-pointer
              ${
                value === option.value
                  ? "text-indigo-600"
                  : "text-slate-400 hover:text-slate-600"
              }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default UnitToggle;
