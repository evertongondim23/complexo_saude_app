import type { ReactNode } from "react";
import { SlidersHorizontal, X } from "lucide-react";

export function FiltroBar({ children, aoLimpar }: { children: ReactNode; aoLimpar?: () => void }) {
  return (
    <div className="card-elevated mb-5 overflow-hidden">
      <div className="flex items-center gap-2 border-b border-border/70 surface-tint px-4 py-2.5">
        <SlidersHorizontal className="size-3.5 text-primary" />
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Filtros
        </span>
        {aoLimpar ? (
          <button
            type="button"
            onClick={aoLimpar}
            className="ml-auto inline-flex items-center gap-1 rounded-full border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground transition hover:border-primary/30 hover:text-foreground"
          >
            <X className="size-3" />
            Limpar
          </button>
        ) : null}
      </div>
      <div className="grid grid-cols-1 items-end gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        {children}
      </div>
    </div>
  );
}

const campoBase =
  "rounded-xl border border-input bg-card px-3 py-2 text-sm shadow-xs outline-none transition focus:border-primary focus:ring-3 focus:ring-primary/15";

export function CampoSelect({
  rotulo,
  valor,
  aoMudar,
  opcoes,
}: {
  rotulo: string;
  valor: string;
  aoMudar: (v: string) => void;
  opcoes: { valor: string; texto: string }[];
}) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="text-xs font-medium text-muted-foreground">{rotulo}</span>
      <select value={valor} onChange={(e) => aoMudar(e.target.value)} className={campoBase}>
        {opcoes.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.texto}
          </option>
        ))}
      </select>
    </label>
  );
}

export function CampoBusca({
  rotulo,
  valor,
  aoMudar,
  placeholder,
}: {
  rotulo: string;
  valor: string;
  aoMudar: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5 sm:col-span-2">
      <span className="text-xs font-medium text-muted-foreground">{rotulo}</span>
      <input
        value={valor}
        onChange={(e) => aoMudar(e.target.value)}
        placeholder={placeholder}
        className={campoBase}
      />
    </label>
  );
}

export function BarraComparativa({
  valor,
  maximo,
  meta,
  ok,
}: {
  valor: number;
  maximo: number;
  meta?: number;
  ok: boolean;
}) {
  const pct = Math.min(100, (valor / Math.max(maximo, 1)) * 100);
  const pctMeta = meta === undefined ? null : Math.min(100, (meta / Math.max(maximo, 1)) * 100);
  return (
    <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
      <div
        className="h-full rounded-full transition-[width] duration-500"
        style={{
          width: `${pct}%`,
          backgroundColor: ok ? "var(--color-success)" : "var(--color-destructive)",
        }}
      />
      {pctMeta !== null ? (
        <span
          className="absolute top-0 h-full w-0.5 bg-foreground/50"
          style={{ left: `${pctMeta}%` }}
        />
      ) : null}
    </div>
  );
}
