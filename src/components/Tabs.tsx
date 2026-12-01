import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { LucideIcon } from 'lucide-react';

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

interface TabOption<T extends string> {
  value: T;
  label: string;
  icon?: LucideIcon;
}

interface TabsProps<T extends string> {
  label: string;
  options: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  idPrefix: string;
}

interface Indicator {
  left: number;
  width: number;
}

export function Tabs<T extends string>({ label, options, value, onChange, idPrefix }: TabsProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const [indicator, setIndicator] = useState<Indicator | null>(null);
  const activeIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );

  useIsomorphicLayoutEffect(() => {
    const measure = () => {
      const node = refs.current[activeIndex];
      if (!node) return;
      const style = getComputedStyle(node);
      const start = parseFloat(style.paddingLeft);
      const end = parseFloat(style.paddingRight);
      setIndicator({ left: node.offsetLeft + start, width: node.offsetWidth - start - end });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [activeIndex]);

  const handleKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const delta = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (delta === 0) return;
    event.preventDefault();
    const next = (index + delta + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  };

  return (
    <div className="border-b border-graphite-200 print:hidden">
      <div
        role="tablist"
        aria-label={label}
        className="relative -mx-2 flex gap-2 overflow-x-auto md:gap-3 md:-mx-3 [scrollbar-width:none]"
      >
        {options.map((option, index) => {
          const active = index === activeIndex;
          const Icon = option.icon;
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
              className={`group relative flex shrink-0 items-center gap-1.5 whitespace-nowrap md:gap-2 rounded-t-lg px-2 py-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest-400 md:px-3 md:text-[15px] ${
                active
                  ? 'text-graphite-900'
                  : 'text-graphite-500 hover:bg-graphite-100/70 hover:text-graphite-800'
              }`}
            >
              {Icon && (
                <Icon
                  aria-hidden
                  className={`h-4 w-4 shrink-0 transition-colors ${
                    active ? 'text-forest-600' : 'text-graphite-400 group-hover:text-graphite-600'
                  }`}
                />
              )}
              {option.label}
              {active && !indicator && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-forest-600 md:inset-x-3"
                />
              )}
            </button>
          );
        })}
        {indicator && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-0.5 rounded-full bg-forest-600 transition-[transform,width] duration-300 ease-out motion-reduce:transition-none"
            style={{ width: indicator.width, transform: `translateX(${indicator.left}px)` }}
          />
        )}
      </div>
    </div>
  );
}
