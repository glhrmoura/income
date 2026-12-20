import { useEffect, useId, useRef, type ReactNode } from 'react';
import { AlertTriangle, Check, Link2, Moon, Sun, X } from 'lucide-react';
import { Skeleton } from '@/components/Skeleton';

export interface Indicador {
  nome: string;
  valor: string | null;
  detalhe: string;
  fonte: string;
  erro?: string;
}

interface SideMenuProps {
  open: boolean;
  onClose: () => void;
  indicadores: Indicador[];
  compartilhado: 'copied' | 'failed' | null;
  onShare: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="px-6 py-5 sm:px-7">
      <h3 className="text-xs font-medium uppercase tracking-[0.08em] text-graphite-500">{titulo}</h3>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function rotuloCompartilhar(estado: SideMenuProps['compartilhado']) {
  if (estado === 'copied') return { texto: 'Link copiado', Icone: Check, cor: 'text-forest-600' };
  if (estado === 'failed') return { texto: 'Falha ao copiar o link', Icone: AlertTriangle, cor: 'text-alert-600' };
  return { texto: 'Copiar link da simulação', Icone: Link2, cor: 'text-graphite-500' };
}

export function SideMenu({
  open,
  onClose,
  indicadores,
  compartilhado,
  onShare,
  theme,
  onToggleTheme,
}: SideMenuProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const frame = requestAnimationFrame(() => closeRef.current?.focus());

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input, [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKey);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [open, onClose]);

  const share = rotuloCompartilhar(compartilhado);
  const escuro = theme === 'dark';

  return (
    <div
      className={`fixed inset-0 z-40 print:hidden ${
        open ? 'visible' : 'invisible transition-[visibility] delay-300 duration-0'
      }`}
      aria-hidden={!open}
    >
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-graphite-900/30 transition-opacity duration-300 motion-reduce:transition-none ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`absolute bottom-[calc(0.75rem+env(safe-area-inset-bottom))] right-3 top-[calc(0.75rem+env(safe-area-inset-top))] flex w-[calc(100%-1.5rem)] max-w-sm flex-col overflow-y-auto rounded-3xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden border border-graphite-200 bg-paper shadow-2xl transition-transform duration-300 ease-out motion-reduce:transition-none ${
          open ? 'translate-x-0' : 'translate-x-[calc(100%+1.5rem)]'
        }`}
      >
        <div className="flex items-center justify-between px-6 pb-3 pt-6 sm:px-7">
          <h2 id={titleId} className="font-display text-xl font-medium tracking-tight text-graphite-900">
            Menu
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Fechar menu"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-graphite-200 text-graphite-700 transition-colors hover:border-graphite-300 hover:bg-graphite-50 hover:text-graphite-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <Secao titulo="Indicadores">
          <dl className="grid gap-3">
            {indicadores.map((item) => (
              <div key={item.nome} className="rounded-2xl border border-graphite-200 px-4 py-4">
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-sm font-medium text-graphite-800">{item.nome}</dt>
                  <dd className="font-display text-xl font-medium tabular-nums text-graphite-900">
                    {item.erro ? '—' : (item.valor ?? <Skeleton className="h-5 w-16" />)}
                  </dd>
                </div>
                {item.erro ? (
                  <p className="mt-1.5 flex items-start gap-1.5 text-xs leading-[150%] text-alert-600">
                    <AlertTriangle aria-hidden className="mt-0.5 h-3 w-3 shrink-0" />
                    {item.erro}
                  </p>
                ) : (
                  <p className="mt-1 text-xs leading-[150%] text-graphite-500">{item.detalhe}</p>
                )}
                <p className="mt-0.5 text-xs text-graphite-400">{item.fonte}</p>
              </div>
            ))}
          </dl>
        </Secao>

        <Secao titulo="Simulação">
          <button
            type="button"
            onClick={onShare}
            className="flex w-full items-center gap-3 rounded-2xl border border-graphite-200 px-4 py-4 text-left transition-colors hover:border-graphite-300"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-graphite-200">
              <share.Icone aria-hidden className={`h-4 w-4 ${share.cor}`} />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-medium text-graphite-800" aria-live="polite">
                {share.texto}
              </span>
              <span className="block text-xs text-graphite-500">
                Gera um link com todos os valores preenchidos
              </span>
            </span>
          </button>
        </Secao>

        <Secao titulo="Aparência">
          <button
            type="button"
            role="switch"
            aria-checked={escuro}
            onClick={onToggleTheme}
            className="flex w-full items-center gap-3 rounded-2xl border border-graphite-200 px-4 py-4 text-left transition-colors hover:border-graphite-300"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-graphite-200">
              {escuro ? (
                <Moon aria-hidden className="h-4 w-4 text-graphite-600" />
              ) : (
                <Sun aria-hidden className="h-4 w-4 text-graphite-600" />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium text-graphite-800">Tema escuro</span>
              <span className="block text-xs text-graphite-500">{escuro ? 'Ativado' : 'Desativado'}</span>
            </span>
            <span
              aria-hidden
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                escuro ? 'bg-forest-600' : 'bg-graphite-200'
              }`}
            >
              <span
                className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-surface shadow-sm transition-transform ${
                  escuro ? 'translate-x-5' : ''
                }`}
              />
            </span>
          </button>
        </Secao>

        <p className="mt-auto px-6 pb-6 pt-8 text-xs sm:px-7 leading-[150%] text-graphite-500">
          Ferramenta de estimativa. Não constitui recomendação de investimento.
        </p>
      </div>
    </div>
  );
}
