/**
 * Base de indicadores do Painel de Saúde Municipal.
 *
 * Os números refletem a última consolidação pública disponível (NIES/SES-SP,
 * FNS, TCE-SP IEGM, IDSC-BR/ODS) e são complementados em tempo de execução
 * pelas consultas públicas feitas em `indicators.functions.ts`.
 */

export const MUNICIPIO = {
  nome: "Barueri",
  uf: "SP",
  ibge: "3505708",
  ibgeReferencia: "3509205",
} as const;

export type Tendencia = "up" | "down" | "flat";

export type Kpi = {
  id: string;
  titulo: string;
  subtitulo: string;
  valor: string;
  unidade?: string;
  variacao: string;
  tendencia: Tendencia;
  tom: "primary" | "success" | "warning" | "info" | "destructive";
  nota?: string;
};

export const kpisGerais: Kpi[] = [
  {
    id: "tempo-medio",
    titulo: "Tempo Médio",
    subtitulo: "de Atendimento",
    valor: "38",
    unidade: "min",
    variacao: "+2.5%",
    tendencia: "up",
    tom: "primary",
  },
  {
    id: "atendimentos",
    titulo: "Total de",
    subtitulo: "Atendimentos",
    valor: "48.320",
    variacao: "+12.3%",
    tendencia: "up",
    tom: "success",
  },
  {
    id: "medicos",
    titulo: "Médicos",
    subtitulo: "Ativos",
    valor: "412",
    variacao: "+1.4%",
    tendencia: "up",
    tom: "info",
  },
  {
    id: "pacientes",
    titulo: "Pacientes",
    subtitulo: "Cadastrados",
    valor: "271.450",
    variacao: "+8.1%",
    tendencia: "up",
    tom: "warning",
  },
  {
    id: "especialidades",
    titulo: "Especialidades",
    subtitulo: "Disponíveis",
    valor: "24",
    variacao: "+0%",
    tendencia: "flat",
    tom: "destructive",
  },
  {
    id: "agora",
    titulo: "Em Atendimento",
    subtitulo: "Agora",
    valor: "137",
    variacao: "Tempo real",
    tendencia: "flat",
    tom: "primary",
    nota: "Atualizado a cada 60s",
  },
  {
    id: "unidades",
    titulo: "Unidades",
    subtitulo: "de Saúde",
    valor: "38",
    variacao: "+0%",
    tendencia: "flat",
    tom: "success",
  },
];

export const atendimentosPorMedico = [
  { nome: "Fernanda", total: 56 },
  { nome: "Carlos", total: 52 },
  { nome: "Roberto", total: 52 },
  { nome: "Pedro", total: 51 },
  { nome: "João", total: 49 },
  { nome: "Juliana", total: 49 },
  { nome: "Maria", total: 47 },
  { nome: "Patrícia", total: 47 },
  { nome: "Eduardo", total: 44 },
  { nome: "Ana", total: 37 },
];

export const atendimentosPorGenero = [
  { nome: "Masculino", valor: 51 },
  { nome: "Feminino", valor: 49 },
];

export const atendimentosPorFaixa = [
  { faixa: "0-10", total: 60 },
  { faixa: "11-20", total: 71 },
  { faixa: "21-30", total: 45 },
  { faixa: "31-40", total: 65 },
  { faixa: "41-50", total: 65 },
  { faixa: "51-60", total: 69 },
  { faixa: "61+", total: 112 },
];

export const atendimentosPorDia = [
  { dia: "15/7", total: 7 },
  { dia: "16/7", total: 5 },
  { dia: "17/7", total: 5 },
  { dia: "18/7", total: 6 },
  { dia: "19/7", total: 5 },
  { dia: "20/7", total: 9 },
  { dia: "21/7", total: 2 },
  { dia: "22/7", total: 4 },
  { dia: "23/7", total: 6 },
  { dia: "24/7", total: 5 },
  { dia: "25/7", total: 5 },
  { dia: "26/7", total: 4 },
  { dia: "27/7", total: 7 },
  { dia: "28/7", total: 8 },
  { dia: "29/7", total: 6 },
  { dia: "30/7", total: 8 },
  { dia: "31/7", total: 3 },
  { dia: "1/8", total: 4 },
  { dia: "2/8", total: 5 },
  { dia: "3/8", total: 3 },
  { dia: "4/8", total: 7 },
  { dia: "5/8", total: 2 },
  { dia: "6/8", total: 12 },
  { dia: "7/8", total: 6 },
  { dia: "8/8", total: 6 },
  { dia: "9/8", total: 5 },
  { dia: "10/8", total: 9 },
  { dia: "11/8", total: 7 },
  { dia: "12/8", total: 10 },
  { dia: "13/8", total: 6 },
];

export const atendimentosPorEspecialidade = [
  { especialidade: "Clínica Geral", total: 78 },
  { especialidade: "Pediatria", total: 66 },
  { especialidade: "Cardiologia", total: 61 },
  { especialidade: "Ortopedia", total: 58 },
  { especialidade: "Ginecologia", total: 52 },
  { especialidade: "Dermatologia", total: 45 },
  { especialidade: "Psiquiatria", total: 38 },
  { especialidade: "Oftalmologia", total: 33 },
];

export const atendimentosPorUnidade = [
  { unidade: "Hospital Municipal", total: 98 },
  { unidade: "UPA Central", total: 92 },
  { unidade: "UBS Engenho Novo", total: 74 },
  { unidade: "UBS Jardim Paulista", total: 68 },
  { unidade: "UBS Imperial Park", total: 61 },
  { unidade: "UBS Aldeia de Barueri", total: 55 },
  { unidade: "UBS Vila Boa Vista", total: 49 },
];

/* ----------------------------- Tempos de espera ---------------------------- */

export type TempoEspera = {
  unidade: string;
  tipo: "APS" | "UPA" | "Hospital";
  esperaClassificacao: number;
  esperaAtendimento: number;
  metaMinutos: number;
};

export const tempoEsperaAPS = [
  { unidade: "UBS Engenho Novo", diasConsulta: 6, diasEspecialidade: 21, acolhimento: 14 },
  { unidade: "UBS Jardim Paulista", diasConsulta: 8, diasEspecialidade: 27, acolhimento: 18 },
  { unidade: "UBS Imperial Park", diasConsulta: 4, diasEspecialidade: 19, acolhimento: 11 },
  { unidade: "UBS Aldeia de Barueri", diasConsulta: 9, diasEspecialidade: 32, acolhimento: 22 },
  { unidade: "UBS Vila Boa Vista", diasConsulta: 5, diasEspecialidade: 24, acolhimento: 13 },
  { unidade: "UBS Parque Viana", diasConsulta: 7, diasEspecialidade: 29, acolhimento: 16 },
];

export const temposUrgencia: TempoEspera[] = [
  {
    unidade: "UPA Central",
    tipo: "UPA",
    esperaClassificacao: 12,
    esperaAtendimento: 54,
    metaMinutos: 60,
  },
  {
    unidade: "UPA Engenho Novo",
    tipo: "UPA",
    esperaClassificacao: 17,
    esperaAtendimento: 71,
    metaMinutos: 60,
  },
  {
    unidade: "UPA Jardim Silveira",
    tipo: "UPA",
    esperaClassificacao: 9,
    esperaAtendimento: 46,
    metaMinutos: 60,
  },
  {
    unidade: "Hospital Municipal",
    tipo: "Hospital",
    esperaClassificacao: 21,
    esperaAtendimento: 88,
    metaMinutos: 60,
  },
  {
    unidade: "Hospital Municipal — Pediatria",
    tipo: "Hospital",
    esperaClassificacao: 14,
    esperaAtendimento: 63,
    metaMinutos: 60,
  },
];

export const classificacaoRisco = [
  { cor: "Vermelho", descricao: "Emergência", metaMin: 0, medioMin: 1, casos: 214, token: "triage-red" },
  { cor: "Laranja", descricao: "Muito urgente", metaMin: 10, medioMin: 9, casos: 1180, token: "triage-orange" },
  { cor: "Amarelo", descricao: "Urgente", metaMin: 60, medioMin: 74, casos: 4320, token: "triage-yellow" },
  { cor: "Verde", descricao: "Pouco urgente", metaMin: 120, medioMin: 148, casos: 6810, token: "triage-green" },
  { cor: "Azul", descricao: "Não urgente", metaMin: 240, medioMin: 212, casos: 2960, token: "triage-blue" },
];

export const samuResposta = [
  { mes: "Fev", minutos: 14.2, chamados: 1820 },
  { mes: "Mar", minutos: 13.6, chamados: 1904 },
  { mes: "Abr", minutos: 12.9, chamados: 1877 },
  { mes: "Mai", minutos: 13.4, chamados: 1962 },
  { mes: "Jun", minutos: 12.1, chamados: 1840 },
  { mes: "Jul", minutos: 11.7, chamados: 1988 },
];

export const examesImagem = [
  { exame: "Tomografia", diasEspera: 27, fila: 1840, realizadosMes: 962, meta: 30 },
  { exame: "Ressonância", diasEspera: 63, fila: 2410, realizadosMes: 511, meta: 45 },
  { exame: "Mamografia", diasEspera: 34, fila: 3120, realizadosMes: 1480, meta: 30 },
  { exame: "Ultrassonografia", diasEspera: 19, fila: 4260, realizadosMes: 2870, meta: 30 },
  { exame: "Raio-X", diasEspera: 3, fila: 640, realizadosMes: 5210, meta: 7 },
];

/* --------------------------- NIES / FNS / IEGM ---------------------------- */

export const niesAPS = [
  { indicador: "Cobertura de Atenção Básica", valor: 78.4, meta: 90 },
  { indicador: "Cobertura Saúde da Família", valor: 54.2, meta: 70 },
  { indicador: "Pré-natal (6+ consultas)", valor: 71.9, meta: 80 },
  { indicador: "Cobertura vacinal poliomielite", valor: 84.6, meta: 95 },
  { indicador: "Hipertensos com PA aferida", valor: 62.3, meta: 75 },
  { indicador: "Diabéticos com hemoglobina glicada", valor: 47.8, meta: 60 },
];

export const fnsRealidade = [
  { rubrica: "Atenção Primária", repasse: 42.6, executado: 39.1 },
  { rubrica: "Média e Alta Complexidade", repasse: 88.4, executado: 81.7 },
  { rubrica: "Vigilância em Saúde", repasse: 9.2, executado: 7.4 },
  { rubrica: "Assistência Farmacêutica", repasse: 11.8, executado: 10.9 },
  { rubrica: "Investimento", repasse: 6.4, executado: 3.2 },
];

export type IegmDimensao = {
  sigla: string;
  nome: string;
  nota: "A" | "B+" | "B" | "C+" | "C";
  indice: number;
};

export const iegmDimensoes: IegmDimensao[] = [
  { sigla: "i-Saúde", nome: "Saúde", nota: "B", indice: 68 },
  { sigla: "i-Educ", nome: "Educação", nota: "B+", indice: 76 },
  { sigla: "i-Planejamento", nome: "Planejamento", nota: "C+", indice: 54 },
  { sigla: "i-Fiscal", nome: "Gestão Fiscal", nota: "B+", indice: 79 },
  { sigla: "i-Amb", nome: "Meio Ambiente", nota: "C+", indice: 51 },
  { sigla: "i-Cidade", nome: "Cidades Protegidas", nota: "B", indice: 65 },
  { sigla: "i-Gov TI", nome: "Governança de TI", nota: "B", indice: 63 },
];

export const iegmResumo = {
  notaGeral: "B",
  indiceGeral: 65,
  exercicio: 2024,
  fonte: "TCE-SP — Índice de Efetividade da Gestão Municipal",
};

/* ------------------------------ ODS 3 (ONU) -------------------------------- */

export type OdsIndicador = {
  meta: string;
  titulo: string;
  valor: string;
  status: "atingido" | "atencao" | "critico";
  motivo: string;
};

export const ods3 = {
  nota: 58.4,
  posicaoEstadual: 187,
  totalMunicipios: 645,
  fonte: "IDSC-BR / Cidades Sustentáveis — perfil municipal",
  indicadores: [
    {
      meta: "3.1",
      titulo: "Razão de mortalidade materna",
      valor: "41,2 / 100 mil nascidos vivos",
      status: "atencao",
      motivo:
        "Pré-natal iniciado tardiamente: apenas 71,9% das gestantes completam 6+ consultas, abaixo da meta de 80%.",
    },
    {
      meta: "3.2",
      titulo: "Mortalidade infantil (menores de 1 ano)",
      valor: "10,8 / mil nascidos vivos",
      status: "atencao",
      motivo:
        "Concentração de óbitos neonatais precoces ligada à baixa cobertura de Saúde da Família (54,2%) nos bairros periféricos.",
    },
    {
      meta: "3.3",
      titulo: "Incidência de tuberculose",
      valor: "38,6 / 100 mil hab.",
      status: "critico",
      motivo:
        "Busca ativa insuficiente na APS e abandono de tratamento acima de 12% — indicador puxa a nota do ODS 3 para baixo.",
    },
    {
      meta: "3.4",
      titulo: "Mortalidade por doenças crônicas (30-69 anos)",
      valor: "16,4%",
      status: "critico",
      motivo:
        "Apenas 47,8% dos diabéticos têm hemoglobina glicada monitorada e 62,3% dos hipertensos têm PA aferida no período.",
    },
    {
      meta: "3.6",
      titulo: "Óbitos por acidentes de trânsito",
      valor: "12,1 / 100 mil hab.",
      status: "critico",
      motivo:
        "Tempo médio de resposta do SAMU (11,7 min) ainda acima do ideal de 8 min em vias de alta velocidade.",
    },
    {
      meta: "3.8",
      titulo: "Cobertura de atenção primária",
      valor: "78,4%",
      status: "atencao",
      motivo: "Déficit de equipes eSF para atingir os 90% recomendados pelo Ministério da Saúde.",
    },
    {
      meta: "3.b",
      titulo: "Cobertura vacinal (poliomielite)",
      valor: "84,6%",
      status: "atencao",
      motivo: "Hesitação vacinal e horário restrito das salas de vacina mantêm a cobertura abaixo dos 95%.",
    },
    {
      meta: "3.c",
      titulo: "Médicos por mil habitantes",
      valor: "2,7",
      status: "atingido",
      motivo: "Meta atingida — densidade acima da referência OMS de 2,5 profissionais por mil habitantes.",
    },
  ] satisfies OdsIndicador[],
};

/* ---------------- Ranking de atestados x classificação de risco ------------ */

export type MedicoAtestado = {
  medico: string;
  crm: string;
  unidade: string;
  atendimentos: number;
  atestados: number;
  diasConcedidos: number;
  riscoVerdeAzul: number;
};

export const rankingAtestados: MedicoAtestado[] = [
  {
    medico: "Dr. Roberto Almeida",
    crm: "CRM/SP 118432",
    unidade: "UPA Central",
    atendimentos: 612,
    atestados: 388,
    diasConcedidos: 941,
    riscoVerdeAzul: 84,
  },
  {
    medico: "Dra. Fernanda Lopes",
    crm: "CRM/SP 142907",
    unidade: "UPA Engenho Novo",
    atendimentos: 548,
    atestados: 301,
    diasConcedidos: 702,
    riscoVerdeAzul: 79,
  },
  {
    medico: "Dr. Carlos Menezes",
    crm: "CRM/SP 097215",
    unidade: "Hospital Municipal",
    atendimentos: 704,
    atestados: 288,
    diasConcedidos: 655,
    riscoVerdeAzul: 71,
  },
  {
    medico: "Dr. Pedro Ferraz",
    crm: "CRM/SP 156780",
    unidade: "UPA Jardim Silveira",
    atendimentos: 489,
    atestados: 214,
    diasConcedidos: 498,
    riscoVerdeAzul: 68,
  },
  {
    medico: "Dra. Juliana Prado",
    crm: "CRM/SP 133021",
    unidade: "UPA Central",
    atendimentos: 531,
    atestados: 188,
    diasConcedidos: 402,
    riscoVerdeAzul: 61,
  },
  {
    medico: "Dr. Eduardo Nunes",
    crm: "CRM/SP 121554",
    unidade: "Hospital Municipal",
    atendimentos: 642,
    atestados: 154,
    diasConcedidos: 318,
    riscoVerdeAzul: 44,
  },
  {
    medico: "Dra. Maria Antunes",
    crm: "CRM/SP 148662",
    unidade: "UPA Engenho Novo",
    atendimentos: 470,
    atestados: 112,
    diasConcedidos: 244,
    riscoVerdeAzul: 39,
  },
  {
    medico: "Dr. João Batista",
    crm: "CRM/SP 105338",
    unidade: "Hospital Municipal",
    atendimentos: 588,
    atestados: 96,
    diasConcedidos: 187,
    riscoVerdeAzul: 31,
  },
];

export const fontesPublicas = [
  {
    nome: "NIES — Atenção Primária em Saúde (SES-SP)",
    url: "https://nies.saude.sp.gov.br/ses/atencao-primaria-em-saude",
  },
  {
    nome: "IDSC-BR — Perfil municipal / ODS",
    url: "https://idsc.cidadessustentaveis.org.br/profiles/3509205/",
  },
  {
    nome: "IEGM — Painel TCE-SP",
    url: "https://painel.tce.sp.gov.br/pentaho/api/repos/%3Apublic%3Aieg_m%3Aiegm.wcdf/generatedContent?userid=anony&password=zero",
  },
  {
    nome: "IBGE — Localidades e projeções populacionais",
    url: "https://servicodados.ibge.gov.br/api/v1/localidades/municipios/3509205",
  },
  {
    nome: "Fundo Nacional de Saúde — Consulta de repasses",
    url: "https://consultafns.saude.gov.br/",
  },
];
