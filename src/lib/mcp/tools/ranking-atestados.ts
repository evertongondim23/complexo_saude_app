import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { rankingAtestados } from "@/lib/health-data";

export default defineTool({
  name: "get_ranking_atestados",
  title: "Ranking de atestados",
  description:
    "Ranking dos médicos que mais emitem atestados na urgência e emergência, cruzado com a classificação de risco dos atendimentos.",
  inputSchema: {
    unidade: z.string().optional().describe("Filtrar por unidade (texto parcial, opcional)."),
    limite: z.number().int().min(1).max(100).default(20).describe("Máximo de médicos retornados."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ unidade, limite }) => {
    const termo = unidade?.trim().toLowerCase();
    const itens = rankingAtestados
      .filter((m) => !termo || String(m.unidade ?? "").toLowerCase().includes(termo))
      .slice(0, limite);
    return {
      content: [{ type: "text", text: JSON.stringify(itens, null, 2) }],
      structuredContent: { total: itens.length, itens },
    };
  },
});
