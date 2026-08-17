import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import {
  classificacaoRisco,
  examesImagem,
  samuResposta,
  tempoEsperaAPS,
  temposUrgencia,
} from "@/lib/health-data";

export default defineTool({
  name: "get_tempos_espera",
  title: "Tempos de espera",
  description:
    "Retorna tempos de espera da Atenção Primária (APS), classificação de risco e atendimento médico em UPA/Hospital, tempo de resposta do SAMU e tempos de exames de imagem em Cajamar/SP.",
  inputSchema: {
    modulo: z
      .enum(["todos", "aps", "urgencia", "risco", "samu", "exames"])
      .default("todos")
      .describe("Qual bloco de tempos retornar."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ modulo }) => {
    const blocos = {
      aps: tempoEsperaAPS,
      urgencia: temposUrgencia,
      risco: classificacaoRisco,
      samu: samuResposta,
      exames: examesImagem,
    } as const;
    const payload = modulo === "todos" ? blocos : { [modulo]: blocos[modulo] };
    return {
      content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
      structuredContent: payload as Record<string, unknown>,
    };
  },
});
