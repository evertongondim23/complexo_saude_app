import { defineMcp } from "@lovable.dev/mcp-js";
import temposEspera from "./tools/tempos-espera";
import indicadoresGestao from "./tools/indicadores-gestao";
import rankingAtestadosTool from "./tools/ranking-atestados";
import resumoMunicipio from "./tools/resumo-municipio";

export default defineMcp({
  name: "health-insights-hub",
  title: "Health Insights Hub",
  version: "0.1.0",
  instructions:
    "Ferramentas do Painel de Saúde Municipal de Cajamar/SP, com indicadores construídos a partir de bases públicas (NIES/SES-SP, IEGM/TCE-SP, IDSC-BR, Fundo Nacional de Saúde e IBGE). Use get_resumo_municipio para o panorama, get_tempos_espera para tempos de APS/UPA/SAMU/exames, get_indicadores_gestao para NIES, FNS, IEGM e ODS 3, e get_ranking_atestados para o ranking de atestados na urgência.",
  tools: [resumoMunicipio, temposEspera, indicadoresGestao, rankingAtestadosTool] as unknown as Parameters<typeof defineMcp>[0]["tools"],
});
