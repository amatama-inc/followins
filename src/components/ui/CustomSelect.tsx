"use client";

import { useState, useRef, useEffect, useId, useMemo } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
  group?: string;
  disabled?: boolean;
}

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  ariaLabel: string;
  id?: string;
  name?: string;
  className?: string;
  surface?: 'light' | 'dark';
  placeholder?: string;
}

export default function CustomSelect({
  value,
  onChange,
  options,
  ariaLabel,
  id,
  name,
  className = '',
  surface = 'light',
  placeholder,
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [typeahead, setTypeahead] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typeaheadTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const generatedId = useId();
  const listboxId = `${id || generatedId}-listbox`;

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value),
    [options, value]
  );

  const selectedIndex = useMemo(
    () => options.findIndex((opt) => opt.value === value),
    [options, value]
  );

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && activeIndex >= 0 && listRef.current) {
      const activeEl = listRef.current.querySelector<HTMLElement>(`[data-option-index="${activeIndex}"]`);
      activeEl?.scrollIntoView({ block: 'nearest' });
    }
  }, [isOpen, activeIndex]);

  useEffect(() => {
    return () => {
      if (typeaheadTimer.current) clearTimeout(typeaheadTimer.current);
    };
  }, []);

  const findNextEnabledIndex = (start: number, step: 1 | -1) => {
    const len = options.length;
    if (len === 0) return -1;
    let idx = start;
    for (let i = 0; i < len; i++) {
      idx = (idx + step + len) % len;
      if (!options[idx]?.disabled) return idx;
    }
    return -1;
  };

  const openMenu = (initialIndex?: number) => {
    setIsOpen(true);
    if (typeof initialIndex === 'number' && initialIndex >= 0) {
      setActiveIndex(initialIndex);
    } else {
      setActiveIndex(selectedIndex >= 0 ? selectedIndex : findNextEnabledIndex(-1, 1));
    }
  };

  const selectByIndex = (idx: number) => {
    const opt = options[idx];
    if (!opt || opt.disabled) return;
    onChange(opt.value);
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      if (isOpen) {
        e.preventDefault();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) {
        openMenu(selectedIndex >= 0 ? selectedIndex : findNextEnabledIndex(-1, 1));
      } else {
        setActiveIndex((prev) => findNextEnabledIndex(prev < 0 ? -1 : prev, 1));
      }
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) {
        openMenu(selectedIndex >= 0 ? selectedIndex : findNextEnabledIndex(options.length, -1));
      } else {
        setActiveIndex((prev) => findNextEnabledIndex(prev < 0 ? options.length : prev, -1));
      }
      return;
    }

    if (e.key === 'Home') {
      e.preventDefault();
      const first = findNextEnabledIndex(-1, 1);
      if (!isOpen) openMenu(first);
      else setActiveIndex(first);
      return;
    }

    if (e.key === 'End') {
      e.preventDefault();
      const last = findNextEnabledIndex(options.length, -1);
      if (!isOpen) openMenu(last);
      else setActiveIndex(last);
      return;
    }

    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!isOpen) {
        openMenu();
      } else if (activeIndex >= 0) {
        selectByIndex(activeIndex);
      }
      return;
    }

    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const nextQuery = (typeahead + e.key).toLowerCase();
      setTypeahead(nextQuery);
      if (typeaheadTimer.current) clearTimeout(typeaheadTimer.current);
      typeaheadTimer.current = setTimeout(() => setTypeahead(''), 500);

      const matchIdx = options.findIndex(
        (opt) => !opt.disabled && opt.label.toLowerCase().startsWith(nextQuery)
      );
      if (matchIdx >= 0) {
        if (isOpen) {
          setActiveIndex(matchIdx);
        } else {
          onChange(options[matchIdx].value);
        }
      }
    }
  };

  const isDarkSurface = surface === 'dark';

  const triggerClasses = isDarkSurface
    ? 'bg-zinc-800 border-zinc-700 text-zinc-100 hover:border-zinc-600 focus-visible:ring-emerald-500'
    : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-100 hover:border-zinc-300 dark:hover:border-zinc-600 focus-visible:ring-emerald-500';

  const menuClasses = isDarkSurface
    ? 'bg-zinc-900 border-zinc-700 text-zinc-100 shadow-2xl'
    : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-100 shadow-xl';

  // Track group headers inline while preserving flat option indices
  let lastGroup: string | undefined;

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {name && <input type="hidden" name={name} value={value} />}

      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        aria-activedescendant={isOpen && activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined}
        onClick={() => (isOpen ? setIsOpen(false) : openMenu())}
        onKeyDown={handleKeyDown}
        className={`w-full min-h-[40px] flex items-center justify-between gap-3 px-3 py-2 text-[13px] md:text-sm font-medium rounded-xl border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${triggerClasses}`}
      >
        <span className="truncate text-left">
          {selectedOption ? selectedOption.label : (placeholder || '')}
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
            isDarkSurface ? 'text-zinc-400' : 'text-zinc-500 dark:text-zinc-400'
          } ${isOpen ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <ul
          ref={listRef}
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          className={`absolute left-0 right-0 mt-1.5 z-50 max-h-60 overflow-y-auto rounded-xl border py-1 custom-scrollbar ${menuClasses}`}
        >
          {options.map((opt, idx) => {
            const showGroupHeader = opt.group && opt.group !== lastGroup;
            if (opt.group) lastGroup = opt.group;
            const isSelected = opt.value === value;
            const isActive = idx === activeIndex;

            return (
              <li key={`${opt.value}-${idx}`} role="presentation">
                {showGroupHeader && (
                  <div
                    className={`px-3 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wider select-none ${
                      isDarkSurface ? 'text-zinc-400' : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    {opt.group}
                  </div>
                )}
                <div
                  id={`${listboxId}-opt-${idx}`}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={opt.disabled || undefined}
                  data-option-index={idx}
                  onMouseEnter={() => !opt.disabled && setActiveIndex(idx)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectByIndex(idx);
                  }}
                  className={`flex items-center justify-between gap-2 px-3 py-2 text-[13px] md:text-sm cursor-pointer transition-colors ${
                    opt.disabled
                      ? 'opacity-45 cursor-not-allowed'
                      : isActive
                        ? isDarkSurface
                          ? 'bg-zinc-800 text-white'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100'
                        : isSelected
                          ? isDarkSurface
                            ? 'text-emerald-400 font-semibold'
                            : 'text-emerald-700 dark:text-emerald-400 font-semibold'
                          : ''
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && (
                    <Check
                      className={`w-4 h-4 shrink-0 ${
                        isDarkSurface ? 'text-emerald-400' : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
