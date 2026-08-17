import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { AppShell } from "@/components/app-shell";
import { Panel, StatusPill } from "@/components/panel";
import { BarraComparativa, CampoBusca, CampoSelect, FiltroBar } from "@/components/filtros";
import {
  classificacaoRisco,
  examesImagem,
  samuResposta,
  tempoEsperaAPS,
  temposUrgencia,
} from "@/lib/health-data";

export const Route = createFileRoute("/tempos")({
  head: () => ({
    meta: [
      { title: "Tempos de Espera | Painel de Saúde Municipal" },
      {
        name: "description",
        content:
          "Tempo de espera na APS, classificação de risco em UPA e Hospital, atendimento médico, resposta do SAMU e exames de imagem.",
      },
      { property: "og:title", content: "Tempos de Espera | Painel de Saúde Municipal" },
      {
        property: "og:description",
        content: "Monitoramento de filas e tempos de resposta da rede municipal de saúde.",
      },
    ],
  }),
  component: Tempos,
});

const eixo = { fontSize: 11, fill: "var(--color-muted-foreground)" };

function Tempos() {
  const [tipo, setTipo] = useState("todos");
  const [busca, setBusca] = useState("");
  const [ordem, setOrdem] = useState("espera");
  const [situacao, setSituacao] = useState("todas");

  const bate = (nome: string) => nome.toLowerCase().includes(busca.trim().toLowerCase());

  const aps = useMemo(() => {
    const lista = tempoEsperaAPS.filter((u) => bate(u.unidade));
    const filtrada = lista.filter((u) =>
      situacao === "todas"
        ? true
        : situacao === "ok"
          ? u.acolhimento <= 15
          : u.acolhimento > 15,
    );
    return [...filtrada].sort((a, b) =>
      ordem === "nome"
        ? a.unidade.localeCompare(b.unidade)
        : ordem === "espera"
          ? b.diasConsulta - a.diasConsulta
          : a.diasConsulta - b.diasConsulta,
    );
  }, [busca, ordem, situacao]);

  const urgencia = useMemo(() => {
    const lista = temposUrgencia.filter((u) => bate(u.unidade));
    const filtrada = lista.filter((u) =>
      situacao === "todas"
        ? true
        : situacao === "ok"
          ? u.esperaAtendimento <= u.metaMinutos
          : u.esperaAtendimento > u.metaMinutos,
    );
    return [...filtrada].sort((a, b) =>
      ordem === "nome"
        ? a.unidade.localeCompare(b.unidade)
        : ordem === "espera"
          ? b.esperaAtendimento - a.esperaAtendimento
          : a.esperaAtendimento - b.esperaAtendimento,
    );
  }, [busca, ordem, situacao]);

  const exames = useMemo(() => {
    const lista = examesImagem.filter((e) => e.exame.toLowerCase().includes(busca.trim().toLowerCase()));
    const filtrada = lista.filter((e) =>
      situacao === "todas" ? true : situacao === "ok" ? e.diasEspera <= e.meta : e.diasEspera > e.meta,
    );
    return [...filtrada].sort((a, b) =>
      ordem === "nome"
        ? a.exame.localeCompare(b.exame)
        : ordem === "espera"
          ? b.diasEspera - a.diasEspera
          : a.diasEspera - b.diasEspera,
    );
  }, [busca, ordem, situacao]);

  const risco = useMemo(
    () =>
      classificacaoRisco.filter((c) =>
        situacao === "todas"
          ? true
          : situacao === "ok"
            ? c.medioMin <= c.metaMin || c.metaMin === 0
            : c.medioMin > c.metaMin && c.metaMin !== 0,
      ),
    [situacao],
  );

  const mostra = (secao: "aps" | "urgencia" | "samu" | "exames") =>
    tipo === "todos" ||
    tipo === secao ||
    (tipo === "urgencia" && secao === "urgencia");

  const limpar = () => {
    setTipo("todos");
    setBusca("");
    setOrdem("espera");
    setSituacao("todas");
  };

  const maxExame = Math.max(...examesImagem.map((e) => e.diasEspera));

  return (
    <AppShell
      titulo="Tempos de Espera"
      descricao="APS, classificação de risco, atendimento médico, SAMU e exames de imagem"
    >
      <FiltroBar aoLimpar={limpar}>
        <CampoSelect
          rotulo="Módulo"
          valor={tipo}
          aoMudar={setTipo}
          opcoes={[
            { valor: "todos", texto: "Todos os módulos" },
            { valor: "aps", texto: "Atenção Primária (APS)" },
            { valor: "urgencia", texto: "UPA e Hospital" },
            { valor: "samu", texto: "SAMU" },
            { valor: "exames", texto: "Exames de imagem" },
          ]}
        />
        <CampoSelect
          rotulo="Situação"
          valor={situacao}
          aoMudar={setSituacao}
          opcoes={[
            { valor: "todas", texto: "Todas" },
            { valor: "ok", texto: "Dentro da meta" },
            { valor: "fora", texto: "Fora da meta" },
          ]}
        />
        <CampoSelect
          rotulo="Ordenar por"
          valor={ordem}
          aoMudar={setOrdem}
          opcoes={[
            { valor: "espera", texto: "Maior espera" },
            { valor: "menor", texto: "Menor espera" },
            { valor: "nome", texto: "Nome (A-Z)" },
          ]}
        />
        <CampoBusca
          rotulo="Buscar unidade / exame"
          valor={busca}
          aoMudar={setBusca}
          placeholder="Ex.: UPA Central, Ressonância"
        />
      </FiltroBar>

      <div className="grid gap-5 xl:grid-cols-2">
        {mostra("aps") ? (
          <Panel
            titulo="Tempo de espera — Atenção Primária (APS)"
            descricao={`Dias até a consulta e minutos de acolhimento · ${aps.length} unidade(s)`}
          >
            <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
              <table className="w-full min-w-[640px] text-sm [&_td]:px-3 [&_td:first-child]:pl-0 [&_td:last-child]:pr-0 [&_th]:whitespace-nowrap [&_th]:px-3 [&_th:first-child]:pl-0 [&_th:last-child]:pr-0">
                <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="pb-3">Unidade</th>
                    <th className="pb-3 text-right">Consulta (dias)</th>
                    <th className="pb-3 text-right">Especialidade (dias)</th>
                    <th className="pb-3 text-right">Acolhimento (min)</th>
                  </tr>
                </thead>
                <tbody>
                  {aps.map((u) => (
                    <tr key={u.unidade} className="border-t border-border">
                      <td className="py-3 font-medium">{u.unidade}</td>
                      <td className="py-3 text-right">{u.diasConsulta}</td>
                      <td className="py-3 text-right">{u.diasEspecialidade}</td>
                      <td className="py-3 text-right">
                        <StatusPill tom={u.acolhimento <= 15 ? "ok" : "atencao"}>
                          {u.acolhimento} min
                        </StatusPill>
                      </td>
                    </tr>
                  ))}
                  {aps.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-muted-foreground">
                        Nenhuma unidade para os filtros selecionados.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </Panel>
        ) : null}

        {mostra("urgencia") ? (
          <Panel
            titulo="Classificação de risco — Protocolo Manchester"
            descricao="Tempo alvo x tempo médio observado em UPA e Hospital Municipal"
          >
            <ul className="space-y-4">
              {risco.map((c) => {
                const dentro = c.medioMin <= c.metaMin || c.metaMin === 0;
                const pct = Math.min(100, (c.medioMin / Math.max(c.metaMin, c.medioMin, 1)) * 100);
                return (
                  <li key={c.cor}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 font-medium">
                        <span
                          className="size-3 rounded-full"
                          style={{ backgroundColor: `var(--color-${c.token})` }}
                        />
                        {c.cor} · <span className="text-muted-foreground">{c.descricao}</span>
                      </span>
                      <span className="text-muted-foreground">
                        {c.medioMin} min <span className="text-xs">/ meta {c.metaMin} min</span>
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: dentro
                            ? "var(--color-success)"
                            : "var(--color-destructive)",
                        }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {c.casos.toLocaleString("pt-BR")} atendimentos no período
                    </p>
                  </li>
                );
              })}
              {risco.length === 0 ? (
                <li className="py-6 text-center text-sm text-muted-foreground">
                  Nenhuma classificação para os filtros selecionados.
                </li>
              ) : null}
            </ul>
          </Panel>
        ) : null}

        {mostra("urgencia") ? (
          <Panel
            titulo="Tempo de atendimento médico — UPA e Hospital"
            descricao="Minutos entre classificação de risco e primeiro atendimento médico"
            className="xl:col-span-2"
          >
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={urgencia}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="unidade" tick={eixo} angle={-15} textAnchor="end" height={70} />
                <YAxis tick={eixo} unit=" min" />
                <Tooltip cursor={{ fill: "var(--color-muted)" }} />
                <Bar
                  dataKey="esperaClassificacao"
                  name="Espera p/ classificação"
                  fill="var(--color-chart-2)"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="esperaAtendimento"
                  name="Espera p/ atendimento médico"
                  fill="var(--color-chart-1)"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>

            <div className="-mx-4 mt-5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
              <table className="w-full min-w-[640px] text-sm [&_td]:px-3 [&_td:first-child]:pl-0 [&_td:last-child]:pr-0 [&_th]:whitespace-nowrap [&_th]:px-3 [&_th:first-child]:pl-0 [&_th:last-child]:pr-0">
                <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="pb-3">Unidade</th>
                    <th className="pb-3">Tipo</th>
                    <th className="pb-3 text-right">Classificação (min)</th>
                    <th className="pb-3 text-right">Atendimento (min)</th>
                    <th className="pb-3 text-right">Meta</th>
                    <th className="pb-3 text-right">Desvio</th>
                  </tr>
                </thead>
                <tbody>
                  {urgencia.map((u) => {
                    const desvio = u.esperaAtendimento - u.metaMinutos;
                    return (
                      <tr key={u.unidade} className="border-t border-border">
                        <td className="py-3 font-medium">{u.unidade}</td>
                        <td className="py-3 text-muted-foreground">{u.tipo}</td>
                        <td className="py-3 text-right">{u.esperaClassificacao}</td>
                        <td className="py-3 text-right">{u.esperaAtendimento}</td>
                        <td className="py-3 text-right text-muted-foreground">{u.metaMinutos}</td>
                        <td className="py-3 text-right">
                          <StatusPill tom={desvio <= 0 ? "ok" : desvio <= 20 ? "atencao" : "critico"}>
                            {desvio > 0 ? `+${desvio}` : desvio} min
                          </StatusPill>
                        </td>
                      </tr>
                    );
                  })}
                  {urgencia.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-muted-foreground">
                        Nenhuma unidade para os filtros selecionados.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </Panel>
        ) : null}

        {mostra("samu") ? (
          <Panel
            titulo="Tempo médio de resposta do SAMU"
            descricao="Minutos entre acionamento e chegada da equipe"
          >
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={samuResposta}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="mes" tick={eixo} />
                <YAxis tick={eixo} unit=" min" domain={[0, 20]} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="minutos"
                  name="Tempo de resposta"
                  stroke="var(--color-chart-5)"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
            <p className="mt-3 text-xs text-muted-foreground">
              Referência nacional para área urbana: até 8 minutos.
            </p>
          </Panel>
        ) : null}

        {mostra("exames") ? (
          <Panel
            titulo="Tempo médio de exames de imagem"
            descricao="Fila e dias de espera por modalidade (marcador indica a meta)"
          >
            <div className="space-y-4">
              {exames.map((e) => (
                <div key={e.exame}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{e.exame}</span>
                    <StatusPill
                      tom={
                        e.diasEspera <= e.meta ? "ok" : e.diasEspera <= e.meta * 1.5 ? "atencao" : "critico"
                      }
                    >
                      {e.diasEspera} dias · meta {e.meta}
                    </StatusPill>
                  </div>
                  <div className="mt-2">
                    <BarraComparativa
                      valor={e.diasEspera}
                      maximo={maxExame}
                      meta={e.meta}
                      ok={e.diasEspera <= e.meta}
                    />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Fila: {e.fila.toLocaleString("pt-BR")} · Realizados no mês:{" "}
                    {e.realizadosMes.toLocaleString("pt-BR")}
                  </p>
                </div>
              ))}
              {exames.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  Nenhum exame para os filtros selecionados.
                </p>
              ) : null}
            </div>
          </Panel>
        ) : null}
      </div>
    </AppShell>
  );
}
