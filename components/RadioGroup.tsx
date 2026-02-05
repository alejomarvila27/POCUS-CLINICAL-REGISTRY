
import React from 'react';

interface RadioGroupProps {
  label: string;
  options: string[];
  selected: string;
  onSelect: (value: string) => void;
  required?: boolean;
}

const RadioGroup: React.FC<RadioGroupProps> = ({ label, options, selected, onSelect, required }) => {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-semibold text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="flex flex-wrap gap-3">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => onSelect(option)}
            className={`
              px-4 py-2 rounded-xl text-sm font-medium border transition-all
              ${selected === option 
                ? 'bg-blue-600 text-white border-blue-600 shadow-md ring-2 ring-blue-500/20' 
                : 'bg-white text-gray-600 border-gray-200 hover:border-blue-200 hover:bg-blue-50'
              }
            `}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
};

export default RadioGroup;
