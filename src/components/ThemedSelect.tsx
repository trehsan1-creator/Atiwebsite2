import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

interface ThemedSelectProps {
  id?: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  variant?: 'recessed' | 'bordered';
  ariaLabel?: string;
}

export const ThemedSelect: React.FC<ThemedSelectProps> = ({
  id,
  name,
  value,
  onChange,
  options,
  variant = 'recessed',
  ariaLabel,
}) => {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, options.indexOf(value))
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  useEffect(() => {
    if (!open) return;
    setActiveIndex(Math.max(0, options.indexOf(value)));

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
    };
  }, [open, options, value]);

  const handleSelect = (option: string) => {
    onChange(option);
    setOpen(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (!open && (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      setOpen(true);
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % options.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleSelect(options[activeIndex]);
    }
  };

  const triggerClass =
    variant === 'bordered'
      ? 'border border-slate-300 bg-white focus:border-[#F26422] focus:ring-[#F26422]/25'
      : 'ds-recessed-well border border-transparent focus:ring-[#F26422]';

  return (
    <div ref={rootRef} className="relative w-full" dir="rtl">
      {name && <input type="hidden" name={name} value={value} />}
      <button
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        className={`w-full rounded-xl px-3.5 py-2.5 text-xs font-bold text-[#0E1F2A] flex items-center justify-between gap-2 text-right transition-all cursor-pointer focus:outline-none focus:ring-2 ${triggerClass} ${
          open ? 'ring-2 ring-[#F26422]/70' : ''
        }`}
      >
        <span className="truncate">{value}</span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180 text-[#F26422]' : 'text-[#526574]'
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          className="absolute top-full inset-x-0 mt-1.5 z-50 max-h-60 overflow-y-auto rounded-2xl bg-[#0E1F2A] p-1.5 border border-white/10 shadow-[0_18px_40px_rgba(14,31,42,0.32)] space-y-1"
        >
          {options.map((option, idx) => {
            const isSelected = option === value;
            const isActive = idx === activeIndex;
            return (
              <li
                key={option}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => handleSelect(option)}
                className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-xs font-bold cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-[#F26422]/18 text-white'
                    : isActive
                    ? 'bg-white/10 text-white'
                    : 'text-slate-200 hover:bg-white/8 hover:text-white'
                }`}
              >
                <span className="leading-5">{option}</span>
                <span
                  className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-colors ${
                    isSelected
                      ? 'border-[#F26422] bg-[#F26422] text-white'
                      : 'border-white/25 bg-transparent'
                  }`}
                  aria-hidden="true"
                >
                  {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
