import React, { useEffect, useRef } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

/**
 * Shared SIAP-PBM Sekjur dropdown matching FilterDropdown / ModalSelectDropdown styling.
 */
const SekjurSelectDropdown = ({
  id,
  label,
  options = [],
  value,
  onChange,
  isOpen,
  onToggle,
  onCloseDropdown,
  buttonWidthClass = 'w-full',
  menuWidthClass = 'min-w-full w-max max-w-[340px]'
}) => {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        onCloseDropdown();
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onCloseDropdown();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onCloseDropdown]);

  const normalizedOptions = options.map((opt) =>
    typeof opt === 'object' && opt !== null
      ? opt
      : { value: opt, label: String(opt) }
  );

  const selectedOption = normalizedOptions.find(
    (opt) => String(opt.value) === String(value)
  );
  const displayLabel = selectedOption ? selectedOption.label : String(value || '');

  return (
    <div className="relative font-sans" ref={containerRef}>
      {label && (
        <label
          htmlFor={id}
          className="block text-[12px] font-semibold text-ink mb-1.5"
        >
          {label}
        </label>
      )}
      <button
        id={id}
        type="button"
        onClick={onToggle}
        className={`${buttonWidthClass} h-[44px] bg-white border rounded-[10px] px-3.5 flex items-center justify-between gap-2 text-left text-[13px] font-semibold text-ink transition-all cursor-pointer focus:outline-none focus:ring-[3px] focus:ring-[#D6DFF8] ${
          isOpen
            ? 'border-royal-blue ring-[3px] ring-[#D6DFF8]'
            : 'border-line hover:border-slate/40'
        }`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className="truncate">{displayLabel}</span>
        {isOpen ? (
          <ChevronUp size={16} className="text-ink shrink-0" />
        ) : (
          <ChevronDown size={16} className="text-slate shrink-0" />
        )}
      </button>

      {isOpen && (
        <div
          className={`absolute left-0 mt-1.5 ${menuWidthClass} bg-white border border-line rounded-[12px] p-1.5 shadow-xl z-50 animate-fade-in space-y-1 max-h-64 overflow-y-auto`}
          role="listbox"
        >
          {normalizedOptions.map((opt) => {
            const isSelected = String(opt.value) === String(value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  onCloseDropdown();
                }}
                className={`w-full text-left px-3 py-2 text-[13px] rounded-[8px] transition-colors cursor-pointer whitespace-normal leading-snug ${
                  isSelected
                    ? 'bg-tint border border-royal-blue text-ink font-semibold'
                    : 'text-slate hover:text-ink hover:bg-slate/5 font-normal border border-transparent'
                }`}
                role="option"
                aria-selected={isSelected}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SekjurSelectDropdown;
