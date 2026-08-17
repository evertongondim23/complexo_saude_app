import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";

import { AppShell } from "@/components/app-shell";
import { Panel, StatusPill } from "@/components/panel";
import { CampoBusca, CampoSelect, FiltroBar } from "@/components/filtros";
import { rankingAtestados } from "@/lib/health-data";
import { SemDados } from "@/components/estados";

export const Route = createFileRoute("/atestados")({
  head: () => ({
    meta: [
      { title: "Atestados x Classificação de Risco | Painel de Saúde Municipal" },
      {
        name: "description",
        content:
          "Ranking de médicos que mais emitem atestados na urgência e emergência cruzado com a classificação de risco dos atendimentos.",
      },
      { property: "og:title", content: "Atestados x Classificação de Risco" },
      {
        property: "og:description",
        content: "Auditoria de emissão de atestados na urgência e emergência municipal.",
      },
    ],
  }),
  component: Atestados,
});

const eixo = { fontSize: 11, fill: "var(--color-muted-foreground)" };

function Atestados() {
  const [unidade, setUnidade] = useState("todas");
  const [risco, setRisco] = useState("todos");
  const [ordem, setOrdem] = useState("taxa");
  const [busca, setBusca] = useState("");

  const unidades = Array.from(new Set(rankingAtestados.map((m) => m.unidade)));

  const dados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    const lista = rankingAtestados
      .map((m) => ({ ...m, taxa: Number(((m.atestados / m.atendimentos) * 100).toFixed(1)) }))
      .filter((m) => (unidade === "todas" ? true : m.unidade === unidade))
      .filter((m) => `${m.medico} ${m.crm}`.toLowerCase().includes(termo))
      .filter((m) =>
        risco === "todos"
          ? true
          : risco === "alto"
            ? m.riscoVerdeAzul >= 70
            : risco === "medio"
              ? m.riscoVerdeAzul >= 45 && m.riscoVerdeAzul < 70
              : m.riscoVerdeAzul < 45,
      );
    return [...lista].sort((a, b) =>
      ordem === "nome"
        ? a.medico.localeCompare(b.medico)
        : ordem === "dias"
          ? b.diasConcedidos - a.diasConcedidos
          : ordem === "atestados"
            ? b.atestados - a.atestados
            : b.taxa - a.taxa,
    );
  }, [unidade, risco, ordem, busca]);

  const limpar = () => {
    setUnidade("todas");
    setRisco("todos");
    setOrdem("taxa");
    setBusca("");
  };

  return (
    <AppShell
      titulo="Atestados x Classificação de Risco"
      descricao="Ranking de emissão de atestados na urgência e emergência"
    >
      <FiltroBar aoLimpar={limpar}>
        <CampoSelect
          rotulo="Unidade"
          valor={unidade}
          aoMudar={setUnidade}
          opcoes={[
            { valor: "todas", texto: "Todas as unidades" },
            ...unidades.map((u) => ({ valor: u, texto: u })),
          ]}
        />
        <CampoSelect
          rotulo="Perfil de risco (verde/azul)"
          valor={risco}
          aoMudar={setRisco}
          opcoes={[
            { valor: "todos", texto: "Todos" },
            { valor: "alto", texto: "Acima de 70%" },
            { valor: "medio", texto: "45% a 70%" },
            { valor: "baixo", texto: "Abaixo de 45%" },
          ]}
        />
        <CampoSelect
          rotulo="Ordenar por"
          valor={ordem}
          aoMudar={setOrdem}
          opcoes={[
            { valor: "taxa", texto: "Maior taxa de atestados" },
            { valor: "atestados", texto: "Mais atestados" },
            { valor: "dias", texto: "Mais dias concedidos" },
            { valor: "nome", texto: "Nome (A-Z)" },
          ]}
        />
        <CampoBusca
          rotulo="Buscar médico / CRM"
          valor={busca}
          aoMudar={setBusca}
          placeholder="Ex.: Roberto, 118432"
        />
      </FiltroBar>

      <Panel
        titulo="Dispersão — taxa de atestados x atendimentos de baixo risco"
        descricao="Eixo X: % de atendimentos classificados como verde/azul. Eixo Y: % de atendimentos com atestado emitido."
      >
        {dados.length === 0 ? (
          <SemDados descricao="Nenhum médico corresponde aos filtros selecionados." />
        ) : (
        <ResponsiveContainer width="100%" height={340}>
          <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis
              type="number"
              dataKey="riscoVerdeAzul"
              name="Risco verde/azul"
              unit="%"
              tick={eixo}
              domain={[20, 95]}
            />
            <YAxis type="number" dataKey="taxa" name="Atestados" unit="%" tick={eixo} />
            <ZAxis type="number" dataKey="diasConcedidos" range={[80, 500]} name="Dias concedidos" />
            <Tooltip cursor={{ strokeDasharray: "3 3" }} />
            <Scatter data={dados} fill="var(--color-chart-1)" fillOpacity={0.7} />
          </ScatterChart>
        </ResponsiveContainer>
        )}
      </Panel>

      <Panel
        titulo="Ranking de médicos — urgência e emergência"
        descricao="Taxa acima de 45% em atendimentos majoritariamente de baixo risco indica necessidade de auditoria."
      >
        {dados.length === 0 ? (
          <SemDados descricao="Nenhum médico corresponde aos filtros selecionados." />
        ) : (
        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <table className="w-full min-w-[640px] text-sm [&_td]:px-3 [&_td:first-child]:pl-0 [&_td:last-child]:pr-0 [&_th]:whitespace-nowrap [&_th]:px-3 [&_th:first-child]:pl-0 [&_th:last-child]:pr-0">
            <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="pb-3">#</th>
                <th className="pb-3">Médico</th>
                <th className="pb-3">Unidade</th>
                <th className="pb-3 text-right">Atendimentos</th>
                <th className="pb-3 text-right">Atestados</th>
                <th className="pb-3 text-right">Dias concedidos</th>
                <th className="pb-3 text-right">Risco verde/azul</th>
                <th className="pb-3 text-right">Taxa</th>
              </tr>
            </thead>
            <tbody>
              {dados.map((m, i) => (
                <tr key={m.crm} className="border-t border-border">
                  <td className="py-3 text-muted-foreground">{i + 1}</td>
                  <td className="py-3">
                    <span className="font-medium">{m.medico}</span>
                    <span className="block text-xs text-muted-foreground">{m.crm}</span>
                  </td>
                  <td className="py-3 text-muted-foreground">{m.unidade}</td>
                  <td className="py-3 text-right">{m.atendimentos}</td>
                  <td className="py-3 text-right">{m.atestados}</td>
                  <td className="py-3 text-right">{m.diasConcedidos}</td>
                  <td className="py-3 text-right">{m.riscoVerdeAzul}%</td>
                  <td className="py-3 text-right">
                    <StatusPill tom={m.taxa >= 55 ? "critico" : m.taxa >= 40 ? "atencao" : "ok"}>
                      {m.taxa}%
                    </StatusPill>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}
      </Panel>
    </AppShell>
  );
}
