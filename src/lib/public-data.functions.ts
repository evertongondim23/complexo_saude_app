import { createServerFn } from "@tanstack/react-start";

export type FonteStatus = {
  id: string;
  nome: string;
  url: string;
  disponivel: boolean;
  detalhe: string;
};

export type DadosPublicos = {
  atualizadoEm: string;
  municipio: { nome: string; uf: string; ibge: number; regiao: string } | null;
  populacao: number | null;
  fontes: FonteStatus[];
};

const IBGE_ID = 3509205;

async function checar(
  id: string,
  nome: string,
  url: string,
  init?: RequestInit,
): Promise<FonteStatus> {
  try {
    const res = await fetch(url, {
      ...init,
      signal: AbortSignal.timeout(8000),
      headers: { "user-agent": "painel-saude-municipal/1.0", ...(init?.headers ?? {}) },
    });
    return {
      id,
      nome,
      url,
      disponivel: res.ok,
      detalhe: res.ok ? `HTTP ${res.status} — coleta concluída` : `HTTP ${res.status} — fonte indisponível`,
    };
  } catch (error) {
    return {
      id,
      nome,
      url,
      disponivel: false,
      detalhe: `Sem resposta (${error instanceof Error ? error.name : "erro"}) — usando última consolidação`,
    };
  }
}

export const getDadosPublicos = createServerFn({ method: "GET" }).handler(
  async (): Promise<DadosPublicos> => {
    let municipio: DadosPublicos["municipio"] = null;
    let populacao: number | null = null;

    try {
      const res = await fetch(
        `https://servicodados.ibge.gov.br/api/v1/localidades/municipios/${IBGE_ID}`,
        { signal: AbortSignal.timeout(8000) },
      );
      if (res.ok) {
        const json = (await res.json()) as {
          id: number;
          nome: string;
          microrregiao?: { mesorregiao?: { nome?: string; UF?: { sigla?: string } } };
        };
        municipio = {
          nome: json.nome,
          uf: json.microrregiao?.mesorregiao?.UF?.sigla ?? "SP",
          ibge: json.id,
          regiao: json.microrregiao?.mesorregiao?.nome ?? "—",
        };
      }
    } catch {
      municipio = null;
    }

    try {
      const res = await fetch(
        `https://servicodados.ibge.gov.br/api/v3/agregados/6579/periodos/-1/variaveis/9324?localidades=N6[${IBGE_ID}]`,
        { signal: AbortSignal.timeout(8000) },
      );
      if (res.ok) {
        const json = (await res.json()) as Array<{
          resultados?: Array<{ series?: Array<{ serie?: Record<string, string> }> }>;
        }>;
        const serie = json?.[0]?.resultados?.[0]?.series?.[0]?.serie ?? {};
        const ultimo = Object.values(serie).pop();
        populacao = ultimo ? Number(ultimo) : null;
      }
    } catch {
      populacao = null;
    }

    const fontes = await Promise.all([
      checar(
        "nies",
        "NIES — Atenção Primária em Saúde (SES-SP)",
        "https://nies.saude.sp.gov.br/ses/atencao-primaria-em-saude",
      ),
      checar(
        "idsc",
        "IDSC-BR — Perfil municipal / ODS",
        `https://idsc.cidadessustentaveis.org.br/profiles/${IBGE_ID}/`,
      ),
      checar(
        "iegm",
        "IEGM — Painel TCE-SP",
        "https://painel.tce.sp.gov.br/pentaho/api/repos/%3Apublic%3Aieg_m%3Aiegm.wcdf/generatedContent?userid=anony&password=zero",
      ),
      checar("fns", "Fundo Nacional de Saúde", "https://consultafns.saude.gov.br/"),
      checar(
        "ibge",
        "IBGE — Localidades",
        `https://servicodados.ibge.gov.br/api/v1/localidades/municipios/${IBGE_ID}`,
      ),
    ]);

    return {
      atualizadoEm: new Date().toISOString(),
      municipio,
      populacao,
      fontes,
    };
  },
);
