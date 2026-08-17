import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";


import {
  Activity,
  Building2,
  Clock,
  Download,
  Filter,
  Stethoscope,
  Users,
  UserRound,
  Zap,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { AppShell } from "@/components/app-shell";
import { KpiCard, Panel } from "@/components/panel";
import {
  ANOS,
  DIAS,
  MEDICOS,
  MESES,
  UNIDADES,
  aplicarFiltros,
  filtrosVazios,
  porDia,
  porEspecialidade,
  porFaixaEtaria,
  porGenero,
  porMedico,
  porUnidade,
  type Filtros,
} from "@/lib/atendimentos";
import { kpisGerais } from "@/lib/health-data";
import { getDadosPublicos } from "@/lib/public-data.functions";
import { PaginaErro, PaginaSkeleton, SemDados } from "@/components/estados";



const dadosPublicosQuery = queryOptions({
  queryKey: ["dados-publicos"],
  queryFn: () => getDadosPublicos(),
  staleTime: 300_000,
});

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard Geral | Painel de Saúde Municipal" },
      {
        name: "description",
        content:
          "Painel público com atendimentos, tempos de espera, SAMU, exames de imagem, IEGM e ODS 3 do município.",
      },
      { property: "og:title", content: "Dashboard Geral | Painel de Saúde Municipal" },
      {
        property: "og:description",
        content: "Indicadores públicos de saúde municipal em um único painel de gestão.",
      },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(dadosPublicosQuery),
  component: Dashboard,
  pendingMs: 200,
  pendingComponent: () => (
    <PaginaSkeleton titulo="Dashboard Geral" kpis={7} paineis={4} />
  ),
  errorComponent: ({ error }) => <PaginaErro titulo="Dashboard Geral" error={error} />,
  notFoundComponent: () => (
    <PaginaErro titulo="Dashboard Geral" error={new Error("Conteúdo não encontrado.")} />
  ),
});


const icones = {
  "tempo-medio": <Clock className="size-5" />,
  atendimentos: <Activity className="size-5" />,
  medicos: <Stethoscope className="size-5" />,
  pacientes: <Users className="size-5" />,
  especialidades: <UserRound className="size-5" />,
  agora: <Zap className="size-5" />,
  unidades: <Building2 className="size-5" />,
} as Record<string, React.ReactNode>;

const eixo = { fontSize: 11, fill: "var(--color-muted-foreground)" };

type CampoFiltro = {
  campo: keyof Filtros;
  label: string;
  padrao: string;
  opcoes: { valor: string; nome: string }[];
};

const camposFiltro: CampoFiltro[] = [
  {
    campo: "ano",
    label: "Ano",
    padrao: "Todos os anos",
    opcoes: ANOS.map((a) => ({ valor: a, nome: a })),
  },
  { campo: "mes", label: "Mês", padrao: "Todos os meses", opcoes: MESES },
  {
    campo: "dia",
    label: "Dia",
    padrao: "Todos os dias",
    opcoes: DIAS.map((d) => ({ valor: d, nome: d })),
  },
  {
    campo: "medico",
    label: "Médico",
    padrao: "Todos os médicos",
    opcoes: MEDICOS.map((m) => ({ valor: m, nome: m })),
  },
  {
    campo: "unidade",
    label: "Unidade",
    padrao: "Todas as unidades",
    opcoes: UNIDADES.map((u) => ({ valor: u, nome: u })),
  },
  {
    campo: "genero",
    label: "Gênero",
    padrao: "Todos",
    opcoes: [
      { valor: "Masculino", nome: "Masculino" },
      { valor: "Feminino", nome: "Feminino" },
    ],
  },
];

function Dashboard() {
  const hoje = new Intl.DateTimeFormat("pt-BR", { dateStyle: "full" }).format(new Date());
  const [filtros, setFiltros] = useState<Filtros>(filtrosVazios);
  const { data: publicos } = useSuspenseQuery(dadosPublicosQuery);

  const dados = useMemo(() => aplicarFiltros(filtros), [filtros]);
  const atendimentosPorMedico = useMemo(() => porMedico(dados), [dados]);
  const atendimentosPorGenero = useMemo(() => porGenero(dados), [dados]);
  const atendimentosPorFaixa = useMemo(() => porFaixaEtaria(dados), [dados]);
  const atendimentosPorDia = useMemo(() => porDia(dados), [dados]);
  const atendimentosPorEspecialidade = useMemo(() => porEspecialidade(dados), [dados]);
  const atendimentosPorUnidade = useMemo(() => porUnidade(dados), [dados]);

  const ativos = camposFiltro.filter((c) => filtros[c.campo]);
  const resumoFiltros = ativos.length
    ? ativos.map((c) => `${c.label}: ${filtros[c.campo]}`).join(" · ")
    : "Nenhum filtro aplicado";

  const municipio = publicos.municipio
    ? `${publicos.municipio.nome}/${publicos.municipio.uf} · IBGE ${publicos.municipio.ibge}`
    : "Município de referência indisponível";
  const populacao = publicos.populacao;

  const kpis = kpisGerais.map((kpi) => {
    if (kpi.id === "atendimentos") {
      return { ...kpi, valor: dados.length.toLocaleString("pt-BR") };
    }
    if (kpi.id === "medicos") {
      return { ...kpi, valor: String(atendimentosPorMedico.length) };
    }
    if (kpi.id === "unidades") {
      return { ...kpi, valor: String(atendimentosPorUnidade.length) };
    }
    if (kpi.id === "especialidades") {
      return { ...kpi, valor: String(atendimentosPorEspecialidade.length) };
    }
    if (kpi.id === "pacientes" && populacao) {
      return {
        ...kpi,
        valor: populacao.toLocaleString("pt-BR"),
        nota: "População estimada — IBGE",
      };
    }
    return kpi;
  });

  function exportarCsv() {
    const linhas = [
      ["Recorte", resumoFiltros],
      ["Município", municipio],
      ["Total de atendimentos", String(dados.length)],
      [],
      ["Médico", "Atendimentos"],
      ...atendimentosPorMedico.map((m) => [m.nome, String(m.total)]),
      [],
      ["Unidade", "Atendimentos"],
      ...atendimentosPorUnidade.map((u) => [u.unidade, String(u.total)]),
      [],
      ["Especialidade", "Atendimentos"],
      ...atendimentosPorEspecialidade.map((e) => [e.especialidade, String(e.total)]),
      [],
      ["Faixa etária", "Atendimentos"],
      ...atendimentosPorFaixa.map((f) => [f.faixa, String(f.total)]),
    ];
    const csv = linhas
      .map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";"))
      .join("\n");
    const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `relatorio-saude-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AppShell
      titulo="Dashboard Geral"
      descricao={`${hoje} · ${municipio}`}
      acoes={
        <button
          onClick={exportarCsv}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-gradient px-4 py-2 text-sm font-medium text-primary-foreground shadow-md shadow-primary/25 transition-transform hover:-translate-y-0.5"
        >
          <Download className="size-4" />
          <span className="hidden sm:inline">Exportar Relatório</span>
        </button>
      }
    >
      <section className="card-elevated overflow-hidden">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border/70 surface-tint px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-primary">
              <Filter className="size-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold">Filtros</p>
              <p className="truncate text-xs text-muted-foreground">{resumoFiltros}</p>
            </div>
          </div>
          {ativos.length > 0 && (
            <button
              onClick={() => setFiltros(filtrosVazios)}
              className="shrink-0 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition hover:border-primary/30 hover:text-foreground"
            >
              Limpar filtros
            </button>
          )}
        </div>
        <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 sm:gap-4 sm:p-5">
          {camposFiltro.map((f) => (
            <label key={f.campo} className="text-xs font-medium text-muted-foreground">
              {f.label}
              <select
                value={filtros[f.campo]}
                onChange={(e) => setFiltros((atual) => ({ ...atual, [f.campo]: e.target.value }))}
                className="mt-1.5 w-full rounded-xl border border-input bg-card px-3 py-2 text-sm text-foreground shadow-xs outline-none transition focus:border-primary focus:ring-3 focus:ring-primary/15"
              >
                <option value="">{f.padrao}</option>
                {f.opcoes.map((o) => (
                  <option key={o.valor} value={o.valor}>
                    {o.nome}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </section>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <KpiCard key={kpi.id} kpi={kpi} icone={icones[kpi.id]} />
        ))}
      </div>

      {dados.length === 0 ? (
        <Panel titulo="Atendimentos" descricao="Nenhum registro no recorte atual">
          <SemDados
            acao={
              <button
                onClick={() => setFiltros(filtrosVazios)}
                className="mt-2 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium transition hover:bg-accent"
              >
                Limpar filtros
              </button>
            }
          />
        </Panel>
      ) : (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
        <Panel
          titulo="Atendimentos por Médico"
          descricao="Volume no recorte selecionado"
          className="md:col-span-2 lg:col-span-4"
        >
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={atendimentosPorMedico}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="nome" tick={eixo} angle={-30} textAnchor="end" height={60} />
              <YAxis tick={eixo} />
              <Tooltip cursor={{ fill: "var(--color-muted)" }} />
              <Bar dataKey="total" fill="var(--color-chart-1)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel titulo="Gênero" descricao="Distribuição %" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={atendimentosPorGenero}
                dataKey="valor"
                nameKey="nome"
                innerRadius={62}
                outerRadius={100}
                paddingAngle={3}
                label={({ name, value }) => `${name}: ${value}%`}
              >
                {atendimentosPorGenero.map((_item, i) => (
                  <Cell key={i} fill={`var(--color-chart-${i + 1})`} stroke="var(--color-card)" />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Panel>

        <Panel titulo="Faixa Etária" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={atendimentosPorFaixa}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="faixa" tick={eixo} />
              <YAxis tick={eixo} />
              <Tooltip cursor={{ fill: "var(--color-muted)" }} />
              <Bar dataKey="total" fill="var(--color-chart-3)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel
          titulo="Atendimentos por Dia"
          descricao="Série diária do período"
          className="md:col-span-2 lg:col-span-4"
        >
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={atendimentosPorDia}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="dia" tick={eixo} interval={2} />
              <YAxis tick={eixo} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="total"
                stroke="var(--color-chart-2)"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Panel>

        <Panel titulo="Especialidades" className="md:col-span-2 lg:col-span-3">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={atendimentosPorEspecialidade} layout="vertical">
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--color-border)"
                horizontal={false}
              />
              <XAxis type="number" tick={eixo} />
              <YAxis type="category" dataKey="especialidade" tick={eixo} width={110} />
              <Tooltip cursor={{ fill: "var(--color-muted)" }} />
              <Bar dataKey="total" fill="var(--color-chart-4)" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel titulo="Unidades" className="md:col-span-2 lg:col-span-3">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={atendimentosPorUnidade} layout="vertical">
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--color-border)"
                horizontal={false}
              />
              <XAxis type="number" tick={eixo} />
              <YAxis type="category" dataKey="unidade" tick={eixo} width={140} />
              <Tooltip cursor={{ fill: "var(--color-muted)" }} />
              <Bar dataKey="total" fill="var(--color-chart-5)" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      </div>
      )}
    </AppShell>
  );
}
