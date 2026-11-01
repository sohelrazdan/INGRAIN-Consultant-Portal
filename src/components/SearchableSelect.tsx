import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';

interface SingleSelectProps {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  enableSearch?: boolean;
  className?: string;
}

export const SearchableSelect: React.FC<SingleSelectProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Select an option...',
  searchPlaceholder = 'Search...',
  enableSearch = true,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && enableSearch && searchInputRef.current) {
      searchInputRef.current.focus();
    } else {
      setSearchQuery('');
    }
  }, [isOpen, enableSearch]);

  const selectOption = (opt: string) => {
    onChange(opt);
    setIsOpen(false);
  };

  const filteredOptions = enableSearch
    ? options.filter((opt) => opt.toLowerCase().includes(searchQuery.toLowerCase().trim()))
    : options;

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <div
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full min-h-[38px] bg-white border rounded-lg px-3 py-2 cursor-pointer transition-all flex items-center justify-between gap-2 shadow-2xs ${
          isOpen
            ? 'border-[#FF7900] ring-1 ring-[#FF7900]'
            : 'border-[#E5E7EB] hover:border-[#73777A]'
        }`}
      >
        <span className={`text-xs truncate ${value ? 'text-[#34383B] font-medium' : 'text-[#73777A]'}`}>
          {value || placeholder}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#34383B] transition-transform duration-200 shrink-0 ${
            isOpen ? 'rotate-180 text-[#FF7900]' : ''
          }`}
        />
      </div>

      {isOpen && (
        <div className="absolute z-50 left-0 right-0 mt-1 bg-white border border-[#E5E7EB] rounded-lg shadow-xl overflow-hidden animate-in fade-in duration-150">
          {enableSearch && options.length > 5 && (
            <div className="p-2 border-b border-[#E5E7EB] bg-[#F5F5F4]/60 flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-[#73777A] shrink-0" />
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
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          )}

          <div className="max-h-52 overflow-y-auto py-1">
            {filteredOptions.length === 0 ? (
              <div className="p-2.5 text-xs text-[#73777A] text-center italic">
                No matching options.
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = value === opt;
                return (
                  <div
                    key={opt}
                    onClick={() => selectOption(opt)}
                    className={`px-3 py-2 text-xs cursor-pointer transition-colors flex items-center justify-between select-none ${
                      isSelected
                        ? 'bg-[#FFF7ED] text-[#FF7900] font-semibold'
                        : 'text-[#34383B] hover:bg-[#FFF7ED] hover:text-[#FF7900]'
                    }`}
                  >
                    <span>{opt}</span>
                    {isSelected && (
                      <span className="text-[10px] font-bold text-[#FF7900]">
                        Active
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
