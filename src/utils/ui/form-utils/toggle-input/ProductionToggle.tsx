import { useState } from 'react';

const ProductionToggle = ({ onChange }:{onChange: any}) => {
  const [isOneTime, setIsOneTime] = useState(true);

  const handleToggle = () => {
    const newState = !isOneTime;
    setIsOneTime(newState);
    if (onChange) {
      onChange(newState ? 'FULL_PRODUCTION' : 'PART_PRODUCTION');
    }
  };

  return (
    <div className="flex flex-col items-start gap-3">
      <label className="text-sm font-medium text-gray-700">Production Type</label>
      <div 
        onClick={handleToggle}
        className="relative flex w-80 h-12 p-1 bg-gray-200 rounded-full cursor-pointer transition-colors duration-300 ease-in-out"
      >
        {/* Sliding Background */}
        <div 
          className={`absolute top-1 bottom-1 w-[49%] bg-white rounded-full shadow-md transition-transform duration-300 ease-in-out ${
            isOneTime ? 'translate-x-full' : 'translate-x-0'
          }`}
        />
        
        {/* Labels */}
        <div className="relative z-10 flex w-full h-full items-center justify-around text-sm font-semibold">
          <span className={`transition-colors duration-300 ${!isOneTime ? 'text-blue-600' : 'text-gray-500'}`}>
            Part Production
          </span>
          <span className={`transition-colors duration-300 ${isOneTime ? 'text-blue-600' : 'text-gray-500'}`}>
            Full Production
          </span>
        </div>
      </div>
    </div>
  );
};

export default ProductionToggle;