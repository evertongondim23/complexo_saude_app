import { defineTool } from "@lovable.dev/mcp-js";
import { fontesPublicas, kpisGerais, MUNICIPIO } from "@/lib/health-data";

export default defineTool({
  name: "get_resumo_municipio",
  title: "Resumo do município",
  description:
    "Resumo do painel: município de referência, KPIs gerais de saúde e lista das fontes públicas oficiais usadas.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: () => {
    const payload = { municipio: MUNICIPIO, kpis: kpisGerais, fontes: fontesPublicas };
    return {
      content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
      structuredContent: payload as unknown as Record<string, unknown>,
    };
  },
});
