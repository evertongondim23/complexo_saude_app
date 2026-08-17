import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { AppShell } from "@/components/app-shell";
import { Panel, StatusPill } from "@/components/panel";
import { CampoBusca, CampoSelect, FiltroBar } from "@/components/filtros";
import { fnsRealidade, iegmDimensoes, iegmResumo, niesAPS, ods3 } from "@/lib/health-data";

export const Route = createFileRoute("/indicadores")({
  head: () => ({
    meta: [
      { title: "Indicadores de Gestão | Painel de Saúde Municipal" },
      {
        name: "description",
        content:
          "NIES Gestor, realidade dos repasses do FNS, Índice IEGM do TCE-SP e desempenho no ODS 3 da ONU.",
      },
      { property: "og:title", content: "Indicadores de Gestão | Painel de Saúde Municipal" },
      {
        property: "og:description",
        content: "NIES, FNS, IEGM e ODS 3 consolidados para a gestão municipal de saúde.",
      },
    ],
  }),
  component: Indicadores,
});

const eixo = { fontSize: 11, fill: "var(--color-muted-foreground)" };

const statusTom = { atingido: "ok", atencao: "atencao", critico: "critico" } as const;
const statusLabel = { atingido: "Atingido", atencao: "Atenção", critico: "Crítico" } as const;

function Indicadores() {
  const [modulo, setModulo] = useState("todos");
  const [situacao, setSituacao] = useState("todas");
  const [ordem, setOrdem] = useState("gap");
  const [busca, setBusca] = useState("");

  const termo = busca.trim().toLowerCase();
  const mostra = (m: string) => modulo === "todos" || modulo === m;

  const nies = useMemo(() => {
    const lista = niesAPS
      .map((i) => ({ ...i, gap: Number((i.valor - i.meta).toFixed(1)) }))
      .filter((i) => i.indicador.toLowerCase().includes(termo))
      .filter((i) =>
        situacao === "todas"
          ? true
          : situacao === "atingido"
            ? i.gap >= 0
            : situacao === "atencao"
              ? i.gap < 0 && i.gap >= -12
              : i.gap < -12,
      );
    return [...lista].sort((a, b) =>
      ordem === "nome" ? a.indicador.localeCompare(b.indicador) : a.gap - b.gap,
    );
  }, [termo, situacao, ordem]);

  const fns = useMemo(() => {
    const lista = fnsRealidade
      .map((r) => ({
        ...r,
        execucao: Number(((r.executado / r.repasse) * 100).toFixed(1)),
      }))
      .filter((r) => r.rubrica.toLowerCase().includes(termo))
      .filter((r) =>
        situacao === "todas"
          ? true
          : situacao === "atingido"
            ? r.execucao >= 90
            : situacao === "atencao"
              ? r.execucao >= 70 && r.execucao < 90
              : r.execucao < 70,
      );
    return [...lista].sort((a, b) =>
      ordem === "nome" ? a.rubrica.localeCompare(b.rubrica) : a.execucao - b.execucao,
    );
  }, [termo, situacao, ordem]);

  const iegm = useMemo(() => {
    const lista = iegmDimensoes
      .filter((d) => `${d.sigla} ${d.nome}`.toLowerCase().includes(termo))
      .filter((d) =>
        situacao === "todas"
          ? true
          : situacao === "atingido"
            ? d.indice >= 70
            : situacao === "atencao"
              ? d.indice >= 55 && d.indice < 70
              : d.indice < 55,
      );
    return [...lista].sort((a, b) =>
      ordem === "nome" ? a.sigla.localeCompare(b.sigla) : a.indice - b.indice,
    );
  }, [termo, situacao, ordem]);

  const ods = useMemo(() => {
    const lista = ods3.indicadores
      .filter((i) => `${i.meta} ${i.titulo}`.toLowerCase().includes(termo))
      .filter((i) =>
        situacao === "todas"
          ? true
          : situacao === "atingido"
            ? i.status === "atingido"
            : situacao === "atencao"
              ? i.status === "atencao"
              : i.status === "critico",
      );
    const peso = { critico: 0, atencao: 1, atingido: 2 } as const;
    return [...lista].sort((a, b) =>
      ordem === "nome" ? a.meta.localeCompare(b.meta) : peso[a.status] - peso[b.status],
    );
  }, [termo, situacao, ordem]);

  const limpar = () => {
    setModulo("todos");
    setSituacao("todas");
    setOrdem("gap");
    setBusca("");
  };

  return (
    <AppShell
      titulo="Indicadores de Gestão"
      descricao="NIES Gestor · FNS Realidade · Índice IEGM · ODS 3 (ONU)"
    >
      <FiltroBar aoLimpar={limpar}>
        <CampoSelect
          rotulo="Módulo"
          valor={modulo}
          aoMudar={setModulo}
          opcoes={[
            { valor: "todos", texto: "Todos os módulos" },
            { valor: "nies", texto: "NIES Gestor" },
            { valor: "fns", texto: "FNS Realidade" },
            { valor: "iegm", texto: "Índice IEGM" },
            { valor: "ods", texto: "ODS 3 (ONU)" },
          ]}
        />
        <CampoSelect
          rotulo="Situação"
          valor={situacao}
          aoMudar={setSituacao}
          opcoes={[
            { valor: "todas", texto: "Todas" },
            { valor: "atingido", texto: "Atingido" },
            { valor: "atencao", texto: "Atenção" },
            { valor: "critico", texto: "Crítico" },
          ]}
        />
        <CampoSelect
          rotulo="Ordenar por"
          valor={ordem}
          aoMudar={setOrdem}
          opcoes={[
            { valor: "gap", texto: "Pior desempenho" },
            { valor: "nome", texto: "Nome (A-Z)" },
          ]}
        />
        <CampoBusca
          rotulo="Buscar indicador"
          valor={busca}
          aoMudar={setBusca}
          placeholder="Ex.: vacinal, tuberculose, i-Saúde"
        />
      </FiltroBar>

      <div className="grid gap-5 xl:grid-cols-2">
        {mostra("nies") ? (
          <Panel
            titulo="NIES Gestor — Atenção Primária"
            descricao={`Percentual alcançado x meta pactuada (SES-SP) · ${nies.length} indicador(es)`}
          >
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={nies} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} />
                <XAxis type="number" tick={eixo} domain={[0, 100]} unit="%" />
                <YAxis type="category" dataKey="indicador" tick={eixo} width={165} />
                <Tooltip cursor={{ fill: "var(--color-muted)" }} />
                <Bar dataKey="valor" name="Alcançado" fill="var(--color-chart-1)" radius={[0, 6, 6, 0]} />
                <Bar dataKey="meta" name="Meta" fill="var(--color-chart-3)" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>

            <div className="-mx-4 mt-5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
              <table className="w-full min-w-[640px] text-sm [&_td]:px-3 [&_td:first-child]:pl-0 [&_td:last-child]:pr-0 [&_th]:whitespace-nowrap [&_th]:px-3 [&_th:first-child]:pl-0 [&_th:last-child]:pr-0">
                <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="pb-3">Indicador</th>
                    <th className="pb-3 text-right">Alcançado</th>
                    <th className="pb-3 text-right">Meta</th>
                    <th className="pb-3 text-right">Diferença</th>
                  </tr>
                </thead>
                <tbody>
                  {nies.map((i) => (
                    <tr key={i.indicador} className="border-t border-border">
                      <td className="py-3 font-medium">{i.indicador}</td>
                      <td className="py-3 text-right">{i.valor}%</td>
                      <td className="py-3 text-right text-muted-foreground">{i.meta}%</td>
                      <td className="py-3 text-right">
                        <StatusPill tom={i.gap >= 0 ? "ok" : i.gap >= -12 ? "atencao" : "critico"}>
                          {i.gap > 0 ? `+${i.gap}` : i.gap} p.p.
                        </StatusPill>
                      </td>
                    </tr>
                  ))}
                  {nies.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-muted-foreground">
                        Nenhum indicador para os filtros selecionados.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </Panel>
        ) : null}

        {mostra("fns") ? (
          <Panel
            titulo="FNS Realidade — Repasses x Execução"
            descricao="Valores em R$ milhões no exercício corrente"
          >
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={fns}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="rubrica" tick={eixo} angle={-15} textAnchor="end" height={70} />
                <YAxis tick={eixo} unit=" mi" />
                <Tooltip cursor={{ fill: "var(--color-muted)" }} />
                <Bar dataKey="repasse" name="Repassado" fill="var(--color-chart-2)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="executado" name="Executado" fill="var(--color-chart-4)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>

            <div className="-mx-4 mt-5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
              <table className="w-full min-w-[640px] text-sm [&_td]:px-3 [&_td:first-child]:pl-0 [&_td:last-child]:pr-0 [&_th]:whitespace-nowrap [&_th]:px-3 [&_th:first-child]:pl-0 [&_th:last-child]:pr-0">
                <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="pb-3">Rubrica</th>
                    <th className="pb-3 text-right">Repassado</th>
                    <th className="pb-3 text-right">Executado</th>
                    <th className="pb-3 text-right">Saldo</th>
                    <th className="pb-3 text-right">Execução</th>
                  </tr>
                </thead>
                <tbody>
                  {fns.map((r) => (
                    <tr key={r.rubrica} className="border-t border-border">
                      <td className="py-3 font-medium">{r.rubrica}</td>
                      <td className="py-3 text-right">R$ {r.repasse.toFixed(1)} mi</td>
                      <td className="py-3 text-right">R$ {r.executado.toFixed(1)} mi</td>
                      <td className="py-3 text-right text-muted-foreground">
                        R$ {(r.repasse - r.executado).toFixed(1)} mi
                      </td>
                      <td className="py-3 text-right">
                        <StatusPill
                          tom={r.execucao >= 90 ? "ok" : r.execucao >= 70 ? "atencao" : "critico"}
                        >
                          {r.execucao}%
                        </StatusPill>
                      </td>
                    </tr>
                  ))}
                  {fns.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-muted-foreground">
                        Nenhuma rubrica para os filtros selecionados.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </Panel>
        ) : null}

        {mostra("iegm") ? (
          <Panel
            titulo={`Índice IEGM — nota geral ${iegmResumo.notaGeral} (${iegmResumo.exercicio})`}
            descricao={iegmResumo.fonte}
          >
            <div className="grid gap-5 md:grid-cols-2">
              <ResponsiveContainer width="100%" height={280}>
                <RadarChart data={iegm}>
                  <PolarGrid stroke="var(--color-border)" />
                  <PolarAngleAxis dataKey="sigla" tick={eixo} />
                  <Radar
                    dataKey="indice"
                    stroke="var(--color-chart-1)"
                    fill="var(--color-chart-1)"
                    fillOpacity={0.35}
                  />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
              <ul className="space-y-2.5 text-sm">
                {iegm.map((d) => (
                  <li key={d.sigla} className="flex items-center justify-between gap-3">
                    <span>
                      <span className="font-medium">{d.sigla}</span>
                      <span className="ml-2 text-xs text-muted-foreground">{d.nome}</span>
                    </span>
                    <StatusPill tom={d.indice >= 70 ? "ok" : d.indice >= 55 ? "atencao" : "critico"}>
                      {d.nota} · {d.indice}
                    </StatusPill>
                  </li>
                ))}
                {iegm.length === 0 ? (
                  <li className="py-6 text-center text-muted-foreground">
                    Nenhuma dimensão para os filtros selecionados.
                  </li>
                ) : null}
              </ul>
            </div>
          </Panel>
        ) : null}

        {mostra("ods") ? (
          <Panel
            titulo={`ODS 3 — Saúde e Bem-Estar · nota ${ods3.nota.toFixed(1)}`}
            descricao={`${ods3.fonte} — posição ${ods3.posicaoEstadual}º de ${ods3.totalMunicipios} municípios paulistas`}
          >
            <ul className="space-y-3">
              {ods.map((i) => (
                <li key={i.meta} className="rounded-lg border border-border p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium">
                      <span className="mr-2 rounded bg-accent px-1.5 py-0.5 text-xs text-accent-foreground">
                        Meta {i.meta}
                      </span>
                      {i.titulo}
                    </span>
                    <StatusPill tom={statusTom[i.status]}>{statusLabel[i.status]}</StatusPill>
                  </div>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">{i.valor}</span> — {i.motivo}
                  </p>
                </li>
              ))}
              {ods.length === 0 ? (
                <li className="py-6 text-center text-sm text-muted-foreground">
                  Nenhuma meta para os filtros selecionados.
                </li>
              ) : null}
            </ul>
          </Panel>
        ) : null}
      </div>
    </AppShell>
  );
}
