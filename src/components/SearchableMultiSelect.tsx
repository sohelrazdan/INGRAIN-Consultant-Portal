import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';

interface MultiSelectProps {
  options: string[];
  selectedValues: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  id?: string;
  error?: boolean;
}

export const SearchableMultiSelect: React.FC<MultiSelectProps> = ({
  options,
  selectedValues,
  onChange,
  placeholder = 'Select options...',
  searchPlaceholder = 'Search...',
  id,
  error = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    } else {
      setSearchQuery('');
    }
  }, [isOpen]);

  const toggleOption = (option: string) => {
    if (selectedValues.includes(option)) {
      onChange(selectedValues.filter((v) => v !== option));
    } else {
      onChange([...selectedValues, option]);
    }
  };

  const removeOption = (option: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(selectedValues.filter((v) => v !== option));
  };

  const filteredOptions = options.filter((option) =>
    option.toLowerCase().includes(searchQuery.toLowerCase().trim())
  );

  return (
    <div ref={containerRef} className="relative w-full" id={id}>
      {/* Dropdown Trigger Box */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full min-h-[44px] bg-white border rounded-lg px-3 py-2 cursor-pointer transition-all flex items-center justify-between gap-2 shadow-2xs ${
          error
            ? 'border-rose-400 ring-1 ring-rose-200'
            : isOpen
            ? 'border-[#FF7900] ring-1 ring-[#FF7900]'
            : 'border-[#E5E7EB] hover:border-[#73777A]'
        }`}
      >
        <div className="flex-1 flex flex-wrap items-center gap-1.5 min-w-0">
          {selectedValues.length === 0 ? (
            <span className="text-sm text-[#73777A] select-none">
              {placeholder}
            </span>
          ) : (
            selectedValues.map((val) => (
              <span
                key={val}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-[#34383B] text-white rounded-md transition-colors shadow-2xs"
              >
                <span className="truncate max-w-[180px]">{val}</span>
                <button
                  type="button"
                  onClick={(e) => removeOption(val, e)}
                  className="hover:text-[#FF7900] p-0.5 rounded transition-colors"
                  aria-label={`Remove ${val}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))
          )}
        </div>

        <div className="flex items-center gap-1 text-[#73777A] shrink-0">
          {selectedValues.length > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange([]);
              }}
              className="text-[11px] text-[#73777A] hover:text-[#34383B] font-medium mr-1 underline"
            >
              Clear
            </button>
          )}
          <ChevronDown
            className={`w-4 h-4 text-[#34383B] transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-[#FF7900]' : ''
            }`}
          />
        </div>
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute z-50 left-0 right-0 mt-1.5 bg-white border border-[#E5E7EB] rounded-lg shadow-xl overflow-hidden animate-in fade-in duration-150">
          {/* Search bar inside dropdown */}
          <div className="p-2 border-b border-[#E5E7EB] bg-[#F5F5F4]/60 flex items-center gap-2">
            <Search className="w-4 h-4 text-[#73777A] shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full text-xs bg-transparent text-[#34383B] placeholder-[#73777A] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-[#73777A] hover:text-[#34383B]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Options List (NO CHECKBOXES / NO TICK BOXES) */}
          <div className="max-h-60 overflow-y-auto py-1 divide-y divide-slate-50">
            {filteredOptions.length === 0 ? (
              <div className="p-3 text-xs text-[#73777A] text-center italic">
                No matching options found.
              </div>
            ) : (
              filteredOptions.map((option) => {
                const isSelected = selectedValues.includes(option);
                return (
                  <div
                    key={option}
                    onClick={() => toggleOption(option)}
                    className={`px-3.5 py-2.5 text-xs cursor-pointer transition-colors flex items-center justify-between select-none ${
                      isSelected
                        ? 'bg-[#FFF7ED] text-[#FF7900] font-semibold'
                        : 'text-[#34383B] hover:bg-[#FFF7ED] hover:text-[#FF7900]'
                    }`}
                  >
                    <span>{option}</span>
                    {isSelected && (
                      <span className="text-[11px] font-bold text-[#FF7900] uppercase tracking-wider">
                        Selected
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Dropdown Footer status */}
          <div className="px-3 py-1.5 bg-[#F5F5F4] border-t border-[#E5E7EB] text-[11px] text-[#73777A] flex items-center justify-between">
            <span>{selectedValues.length} selected</span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="font-medium text-[#34383B] hover:text-[#FF7900]"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
