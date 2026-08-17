import type { ReactNode } from "react";
import { TrendingDown, TrendingUp, Minus } from "lucide-react";
import type { Kpi } from "@/lib/health-data";

const tomBg: Record<Kpi["tom"], string> = {
  primary: "bg-primary/10 text-primary ring-primary/15",
  success: "bg-success/12 text-success ring-success/15",
  warning: "bg-warning/18 text-warning-foreground ring-warning/20",
  info: "bg-info/12 text-info ring-info/15",
  destructive: "bg-destructive/10 text-destructive ring-destructive/15",
};

const tomBarra: Record<Kpi["tom"], string> = {
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  info: "bg-info",
  destructive: "bg-destructive",
};

export function KpiCard({
  kpi,
  icone,
  className,
}: {
  kpi: Kpi;
  icone: ReactNode;
  className?: string;
}) {
  const Trend =
    kpi.tendencia === "up" ? TrendingUp : kpi.tendencia === "down" ? TrendingDown : Minus;

  return (
    <div className={`card-elevated card-interactive relative min-w-0 overflow-hidden p-4 sm:p-5 ${className ?? ""}`}>
      <span className={`absolute inset-x-0 top-0 h-0.5 ${tomBarra[kpi.tom]} opacity-70`} />
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {kpi.titulo}
          </p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground/80">{kpi.subtitulo}</p>
        </div>
        <div
          className={`flex size-10 shrink-0 items-center justify-center rounded-xl ring-1 ${tomBg[kpi.tom]}`}
        >
          {icone}
        </div>
      </div>
      <p className="num mt-5 font-display text-2xl font-semibold sm:mt-6 sm:text-3xl">
        {kpi.valor}
        {kpi.unidade ? (
          <span className="ml-1 text-sm font-normal text-muted-foreground">{kpi.unidade}</span>
        ) : null}
      </p>
      <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 font-medium text-success">
          <Trend className="size-3" />
          {kpi.variacao}
        </span>
        <span className="truncate">{kpi.nota ?? "vs. mês anterior"}</span>
      </p>
    </div>
  );
}

export function Panel({
  titulo,
  descricao,
  acoes,
  children,
  className,
}: {
  titulo: string;
  descricao?: string;
  acoes?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`card-elevated flex min-w-0 flex-col ${className ?? ""}`}>
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border/70 px-4 py-3.5 sm:px-5 sm:py-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="h-8 w-1 shrink-0 rounded-full bg-brand-gradient" />
          <div className="min-w-0">
            <h2 className="truncate font-display text-sm font-semibold sm:text-base">{titulo}</h2>
            {descricao ? (
              <p className="truncate text-xs text-muted-foreground">{descricao}</p>
            ) : null}
          </div>
        </div>
        {acoes ? <div className="shrink-0">{acoes}</div> : null}
      </header>
      <div className="min-w-0 flex-1 p-4 sm:p-5">{children}</div>
    </section>
  );
}

export function StatusPill({
  tom,
  children,
}: {
  tom: "ok" | "atencao" | "critico";
  children: ReactNode;
}) {
  const classes =
    tom === "ok"
      ? "bg-success/12 text-success ring-success/20"
      : tom === "atencao"
        ? "bg-warning/18 text-warning-foreground ring-warning/25"
        : "bg-destructive/12 text-destructive ring-destructive/20";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${classes}`}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}
