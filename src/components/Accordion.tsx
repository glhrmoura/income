import { useId, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

interface AccordionProps {
  title: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}

export function Accordion({ title, open, onToggle, children }: AccordionProps) {
  const id = useId();
  const panelId = `${id}-panel`;

  return (
    <section className="border-b border-graphite-200">
      <h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-4 py-6 text-left font-display text-2xl font-medium tracking-tight text-graphite-900 md:text-[1.75rem] print:pointer-events-none"
        >
          {title}
          <ChevronDown
            aria-hidden="true"
            className={`h-5 w-5 shrink-0 text-graphite-500 transition-transform duration-200 print:hidden ${open ? 'rotate-180' : ''}`}
          />
        </button>
      </h2>
      {open && <div id={panelId}>{children}</div>}
    </section>
  );
}
