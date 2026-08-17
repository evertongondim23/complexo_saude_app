import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { fnsRealidade, iegmDimensoes, iegmResumo, niesAPS, ods3 } from "@/lib/health-data";

export default defineTool({
  name: "get_indicadores_gestao",
  title: "Indicadores de gestão",
  description:
    "Retorna indicadores de gestão do município: NIES/SES-SP (atenção primária), Fundo Nacional de Saúde (repasses x execução), IEGM/TCE-SP (dimensões e nota) e ODS 3 da ONU com justificativas das notas.",
  inputSchema: {
    modulo: z
      .enum(["todos", "nies", "fns", "iegm", "ods3"])
      .default("todos")
      .describe("Qual conjunto de indicadores retornar."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ modulo }) => {
    const blocos = {
      nies: niesAPS,
      fns: fnsRealidade,
      iegm: { resumo: iegmResumo, dimensoes: iegmDimensoes },
      ods3,
    } as const;
    const payload = modulo === "todos" ? blocos : { [modulo]: blocos[modulo] };
    return {
      content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
      structuredContent: payload as Record<string, unknown>,
    };
  },
});
