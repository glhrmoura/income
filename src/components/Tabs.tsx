import { useRef, type KeyboardEvent } from 'react';

interface TabsProps<T extends string> {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  idPrefix: string;
}

export function Tabs<T extends string>({ label, options, value, onChange, idPrefix }: TabsProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const delta = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (delta === 0) return;
    event.preventDefault();
    const next = (index + delta + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      className="-mx-6 flex gap-6 overflow-x-auto border-b border-graphite-200 px-6 [scrollbar-width:none] print:hidden md:mx-0 md:gap-8 md:px-0"
    >
      {options.map((option, index) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            ref={(node) => {
              refs.current[index] = node;
            }}
            id={`${idPrefix}-tab-${option.value}`}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls={`${idPrefix}-panel`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => handleKey(event, index)}
            className={`-mb-px shrink-0 whitespace-nowrap border-b-2 pb-3 pt-1 text-sm font-medium transition-colors md:text-[15px] ${
              active
                ? 'border-forest-600 text-graphite-900'
                : 'border-transparent text-graphite-400 hover:text-graphite-700'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
