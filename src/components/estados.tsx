import type { ReactNode } from "react";
import { AlertTriangle, Inbox, RefreshCw } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { Panel } from "@/components/panel";

export function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-muted ${className ?? ""}`} />;
}

/** Placeholder de gráfico dentro de um painel enquanto os dados carregam. */
export function GraficoSkeleton({ altura = 260 }: { altura?: number }) {
  return (
    <div className="flex w-full items-end gap-3" style={{ height: altura }}>
      {[0.62, 0.88, 0.45, 0.74, 0.96, 0.58, 0.8].map((f, i) => (
        <div key={i} className="flex-1" style={{ height: altura * f }}>
          <Skeleton className="h-full w-full" />
        </div>
      ))}
    </div>
  );
}

/** Painel completo em estado de carregamento. */
export function PainelSkeleton({
  titulo = "Carregando…",
  altura = 260,
  className,
}: {
  titulo?: string;
  altura?: number;
  className?: string;
}) {
  return (
    <Panel
      titulo={titulo}
      descricao="Buscando dados nas fontes públicas"
      className={className ?? ""}
    >
      <div className="space-y-3">
        <Skeleton className="h-4 w-2/5" />
        <GraficoSkeleton altura={altura} />
      </div>
    </Panel>
  );
}

export function KpiSkeleton() {
  return (
    <div className="card-elevated min-w-0 p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-3 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
        <Skeleton className="size-10 shrink-0 rounded-xl" />
      </div>
      <Skeleton className="mt-6 h-8 w-2/3" />
      <Skeleton className="mt-3 h-3 w-1/2" />
    </div>
  );
}

export function TabelaSkeleton({ linhas = 6 }: { linhas?: number }) {
  return (
    <div className="space-y-2.5">
      {Array.from({ length: linhas }).map((_, i) => (
        <Skeleton key={i} className="h-9 w-full" />
      ))}
    </div>
  );
}

/** Estado vazio: nenhum registro para o recorte/filtros aplicados. */
export function SemDados({
  titulo = "Sem dados para este recorte",
  descricao = "Ajuste ou limpe os filtros para visualizar os indicadores.",
  acao,
}: {
  titulo?: string;
  descricao?: string;
  acao?: ReactNode;
}) {
  return (
    <div className="flex min-h-[180px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border/80 px-6 py-8 text-center">
      <Inbox className="size-6 text-muted-foreground/70" />
      <p className="text-sm font-medium">{titulo}</p>
      <p className="max-w-sm text-xs text-muted-foreground">{descricao}</p>
      {acao}
    </div>
  );
}

/** Estado de erro para um módulo/painel. */
export function ErroModulo({
  titulo = "Não foi possível carregar os dados",
  mensagem,
  aoTentarNovamente,
}: {
  titulo?: string;
  mensagem?: string;
  aoTentarNovamente?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex min-h-[180px] flex-col items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-6 py-8 text-center"
    >
      <AlertTriangle className="size-6 text-destructive" />
      <p className="text-sm font-medium text-destructive">{titulo}</p>
      <p className="max-w-md text-xs text-muted-foreground">
        {mensagem || "As fontes públicas não responderam. Tente novamente em instantes."}
      </p>
      {aoTentarNovamente ? (
        <button
          onClick={aoTentarNovamente}
          className="mt-2 inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium transition hover:bg-accent"
        >
          <RefreshCw className="size-3.5" />
          Tentar novamente
        </button>
      ) : null}
    </div>
  );
}

/** Página inteira em carregamento (pendingComponent das rotas). */
export function PaginaSkeleton({
  titulo,
  descricao,
  kpis = 0,
  paineis = 2,
}: {
  titulo: string;
  descricao?: string;
  kpis?: number;
  paineis?: number;
}) {
  return (
    <AppShell titulo={titulo} descricao={descricao ?? "Carregando dados públicos…"}>
      {kpis > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: kpis }).map((_, i) => (
            <KpiSkeleton key={i} />
          ))}
        </div>
      ) : null}
      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: paineis }).map((_, i) => (
          <Panel key={i} titulo="Carregando…" descricao="Buscando dados nas fontes públicas">
            <TabelaSkeleton />
          </Panel>
        ))}
      </div>
    </AppShell>
  );
}

/** Página inteira em erro (errorComponent das rotas). */
export function PaginaErro({
  titulo,
  error,
  aoTentarNovamente,
}: {
  titulo: string;
  error?: Error;
  aoTentarNovamente?: () => void;
}) {
  return (
    <AppShell titulo={titulo} descricao="Falha ao carregar os dados">
      <Panel titulo="Erro de carregamento">
        <ErroModulo
          mensagem={error?.message ?? ""}
          {...(aoTentarNovamente ? { aoTentarNovamente } : {})}
        />
      </Panel>
    </AppShell>
  );
}
