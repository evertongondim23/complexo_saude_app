import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { CheckCircle2, ExternalLink, RefreshCw, XCircle } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { Panel } from "@/components/panel";
import { getDadosPublicos } from "@/lib/public-data.functions";
import { PaginaErro, PaginaSkeleton, SemDados } from "@/components/estados";

const fontesQuery = queryOptions({
  queryKey: ["dados-publicos"],
  queryFn: () => getDadosPublicos(),
  staleTime: 60_000,
});

export const Route = createFileRoute("/fontes")({
  head: () => ({
    meta: [
      { title: "Fontes de Dados Públicos | Painel de Saúde Municipal" },
      {
        name: "description",
        content:
          "Status das integrações com NIES/SES-SP, IDSC-BR, IEGM/TCE-SP, Fundo Nacional de Saúde e IBGE.",
      },
      { property: "og:title", content: "Fontes de Dados Públicos" },
      {
        property: "og:description",
        content: "Monitoramento das APIs públicas que alimentam o painel de saúde municipal.",
      },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(fontesQuery),
  component: Fontes,
  pendingMs: 200,
  pendingComponent: () => <PaginaSkeleton titulo="Fontes de Dados Públicos" paineis={2} />,
  errorComponent: ({ error }) => <PaginaErro titulo="Fontes de Dados Públicos" error={error} />,
  notFoundComponent: () => (
    <PaginaErro
      titulo="Fontes de Dados Públicos"
      error={new Error("Conteúdo não encontrado.")}
    />
  ),
});

function Fontes() {
  const { data, refetch, isFetching } = useSuspenseQuery(fontesQuery);

  return (
    <AppShell
      titulo="Fontes de Dados Públicos"
      descricao="Coleta em tempo real das bases oficiais que alimentam o painel"
      acoes={
        <button
          onClick={() => void refetch()}
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium transition-colors hover:bg-accent"
        >
          <RefreshCw className={`size-4 ${isFetching ? "animate-spin" : ""}`} />
          Atualizar coleta
        </button>
      }
    >
      <div className="grid gap-5 xl:grid-cols-3">
        <Panel titulo="Município de referência" className="xl:col-span-1">
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Município</dt>
              <dd className="font-medium">{data.municipio?.nome ?? "—"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">UF</dt>
              <dd className="font-medium">{data.municipio?.uf ?? "—"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Código IBGE</dt>
              <dd className="font-medium">{data.municipio?.ibge ?? "—"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Região</dt>
              <dd className="font-medium">{data.municipio?.regiao ?? "—"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">População estimada</dt>
              <dd className="font-medium">
                {data.populacao ? data.populacao.toLocaleString("pt-BR") : "—"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Última coleta</dt>
              <dd className="font-medium">
                {new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(
                  new Date(data.atualizadoEm),
                )}
              </dd>
            </div>
          </dl>
        </Panel>

        <Panel
          titulo="Status das integrações"
          descricao="Verificação de disponibilidade das APIs e portais oficiais"
          className="xl:col-span-2"
        >
          {data.fontes.length === 0 ? (
            <SemDados
              titulo="Nenhuma fonte monitorada"
              descricao="A coleta não retornou integrações. Atualize a coleta para tentar novamente."
            />
          ) : (
          <ul className="space-y-3">
            {data.fontes.map((f) => (
              <li
                key={f.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3"
              >
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-sm font-medium">
                    {f.disponivel ? (
                      <CheckCircle2 className="size-4 text-success" />
                    ) : (
                      <XCircle className="size-4 text-destructive" />
                    )}
                    {f.nome}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">{f.detalhe}</p>
                </div>
                <a
                  href={f.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                >
                  Abrir fonte <ExternalLink className="size-3.5" />
                </a>
              </li>
            ))}
          </ul>
          )}
          <p className="mt-4 text-xs text-muted-foreground">
            Quando uma fonte está indisponível, o painel exibe a última consolidação oficial
            carregada, mantendo a rastreabilidade do indicador.
          </p>
        </Panel>
      </div>
    </AppShell>
  );
}
