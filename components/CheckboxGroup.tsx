
import React from 'react';
import { Check } from 'lucide-react';

interface CheckboxGroupProps {
  label: string;
  options: string[];
  selected: string[];
  onToggle: (option: string) => void;
  required?: boolean;
}

const CheckboxGroup: React.FC<CheckboxGroupProps> = ({ label, options, selected, onToggle, required }) => {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-semibold text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="flex flex-wrap gap-3">
        {options.map((option) => {
          const isSelected = selected.includes(option);
          return (
            <button
              key={option}
              type="button"
              onClick={() => onToggle(option)}
              className={`
                flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-all
                ${isSelected 
                  ? 'bg-blue-50 text-blue-700 border-blue-600 ring-2 ring-blue-500/20' 
                  : 'bg-white text-gray-600 border-gray-200 hover:border-blue-200 hover:bg-blue-50'
                }
              `}
            >
              <div className={`
                w-4 h-4 rounded-md flex items-center justify-center border transition-all
                ${isSelected ? 'bg-blue-600 border-blue-600' : 'bg-gray-100 border-gray-300'}
              `}>
                {isSelected && <Check className="w-3 h-3 text-white" />}
              </div>
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default CheckboxGroup;
