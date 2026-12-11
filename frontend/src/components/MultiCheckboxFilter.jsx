import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown } from 'lucide-react';

const MultiCheckboxFilter = ({
  title,
  label = title || "Filter", // Support both title and label props
  options = [],
  selectedOptions: externalSelectedOptions = [],
  onChange = () => {},
  className = ""
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [internalSelectedOptions, setInternalSelectedOptions] = useState([]);
  const dropdownRef = useRef(null);

  // Transform options to consistent format and synchronize with external state
  useEffect(() => {
    const transformedOptions = options.map((option, index) => {
      if (typeof option === 'string') {
        return {
          id: option,
          label: option,
          checked: externalSelectedOptions.includes(option)
        };
      } else if (typeof option === 'object' && option !== null) {
        return {
          id: option.id || option.value || option.label || index,
          label: option.label || option.name || option.value || option,
          checked: option.checked || externalSelectedOptions.includes(option.id || option.value || option.label)
        };
      }
      return {
        id: index,
        label: String(option),
        checked: externalSelectedOptions.includes(option)
      };
    });
    
    setInternalSelectedOptions(transformedOptions);
  }, [options, externalSelectedOptions]);

  // Fermer le dropdown quand on clique à l'extérieur
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggle = (optionId) => {
    const updatedOptions = internalSelectedOptions.map(option =>
      option.id === optionId
        ? { ...option, checked: !option.checked }
        : option
    );
    setInternalSelectedOptions(updatedOptions);

    // Return checked values to parent
    const checkedValues = updatedOptions
      .filter(option => option.checked)
      .map(option => option.id);

    onChange(checkedValues, updatedOptions);
  };

  const selectedCount = internalSelectedOptions.filter(option => option.checked).length;

  return (
    <div className={`relative inline-block ${className}`} ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] transition-colors min-w-[120px] justify-between"
      >
        <span className="font-medium">{label}</span>
        <ChevronDown
          className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-56 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
          <div className="p-2 space-y-1 max-h-60 overflow-y-auto">
            {internalSelectedOptions.map((option) => (
              <label
                key={option.id}
                className="flex items-center gap-3 px-3 py-2 hover:bg-gray-50 rounded-md cursor-pointer transition-colors"
              >
                <input
                  type="checkbox"
                  checked={option.checked || false}
                  onChange={() => handleToggle(option.id)}
                  className="w-4 h-4 text-[#C174F2] bg-gray-100 border-gray-300 rounded focus:ring-[#C174F2] focus:ring-2"
                />
                <span className="text-sm text-gray-700 select-none flex-1">
                  {option.label}
                </span>
              </label>
            ))}
          </div>

          {/* Footer avec compteur */}
          {internalSelectedOptions.length > 0 && (
            <div className="border-t border-gray-100 px-3 py-2">
              <span className="text-xs text-gray-500">
                {selectedCount} sur {internalSelectedOptions.length} sélectionné{selectedCount > 1 ? 's' : ''}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MultiCheckboxFilter;