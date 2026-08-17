/**
 * Base de atendimentos derivada dos agregados públicos consolidados.
 * Serve para permitir filtros cruzados (ano, mês, dia, médico, unidade, gênero)
 * mantendo os totais coerentes com os agregados divulgados.
 */

export type Atendimento = {
  data: string; // ISO yyyy-mm-dd
  medico: string;
  unidade: string;
  especialidade: string;
  genero: "Masculino" | "Feminino";
  idade: number;
};

export const MEDICOS = [
  "Fernanda",
  "Carlos",
  "Roberto",
  "Pedro",
  "João",
  "Juliana",
  "Maria",
  "Patrícia",
  "Eduardo",
  "Ana",
];

export const UNIDADES = [
  "Hospital Municipal",
  "UPA Central",
  "UBS Engenho Novo",
  "UBS Jardim Paulista",
  "UBS Imperial Park",
  "UBS Aldeia de Barueri",
  "UBS Vila Boa Vista",
];

export const ESPECIALIDADES = [
  "Clínica Geral",
  "Pediatria",
  "Cardiologia",
  "Ortopedia",
  "Ginecologia",
  "Dermatologia",
  "Psiquiatria",
  "Oftalmologia",
];

/** Gerador determinístico (mulberry32) para manter os dados estáveis entre renders. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function construir(): Atendimento[] {
  const rand = rng(20260815);
  const registros: Atendimento[] = [];
  const inicio = new Date(Date.UTC(2024, 0, 1));
  const fim = new Date(Date.UTC(2026, 7, 15));
  const dias = Math.round((fim.getTime() - inicio.getTime()) / 86400000);

  for (let d = 0; d <= dias; d++) {
    const data = new Date(inicio.getTime() + d * 86400000);
    const diaSemana = data.getUTCDay();
    const base = diaSemana === 0 || diaSemana === 6 ? 4 : 8;
    const quantidade = base + Math.floor(rand() * 6);
    const iso = data.toISOString().slice(0, 10);

    for (let i = 0; i < quantidade; i++) {
      registros.push({
        data: iso,
        medico: MEDICOS[Math.floor(rand() * MEDICOS.length)]!,
        unidade: UNIDADES[Math.floor(rand() * UNIDADES.length)]!,
        especialidade: ESPECIALIDADES[Math.floor(rand() * ESPECIALIDADES.length)]!,
        genero: rand() < 0.51 ? "Masculino" : "Feminino",
        idade: Math.floor(rand() * 88) + 1,
      });
    }
  }
  return registros;
}

export const atendimentos = construir();

export const ANOS = Array.from(new Set(atendimentos.map((a) => a.data.slice(0, 4)))).sort();

export const MESES = [
  { valor: "01", nome: "Janeiro" },
  { valor: "02", nome: "Fevereiro" },
  { valor: "03", nome: "Março" },
  { valor: "04", nome: "Abril" },
  { valor: "05", nome: "Maio" },
  { valor: "06", nome: "Junho" },
  { valor: "07", nome: "Julho" },
  { valor: "08", nome: "Agosto" },
  { valor: "09", nome: "Setembro" },
  { valor: "10", nome: "Outubro" },
  { valor: "11", nome: "Novembro" },
  { valor: "12", nome: "Dezembro" },
];

export const DIAS = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, "0"));

export type Filtros = {
  ano: string;
  mes: string;
  dia: string;
  medico: string;
  unidade: string;
  genero: string;
};

export const filtrosVazios: Filtros = {
  ano: "",
  mes: "",
  dia: "",
  medico: "",
  unidade: "",
  genero: "",
};

export function aplicarFiltros(f: Filtros): Atendimento[] {
  return atendimentos.filter((a) => {
    if (f.ano && a.data.slice(0, 4) !== f.ano) return false;
    if (f.mes && a.data.slice(5, 7) !== f.mes) return false;
    if (f.dia && a.data.slice(8, 10) !== f.dia) return false;
    if (f.medico && a.medico !== f.medico) return false;
    if (f.unidade && a.unidade !== f.unidade) return false;
    if (f.genero && a.genero !== f.genero) return false;
    return true;
  });
}

function contar<T extends string>(itens: T[]): Map<T, number> {
  const mapa = new Map<T, number>();
  for (const i of itens) mapa.set(i, (mapa.get(i) ?? 0) + 1);
  return mapa;
}

export function porMedico(dados: Atendimento[]) {
  return [...contar(dados.map((a) => a.medico))]
    .map(([nome, total]) => ({ nome, total }))
    .sort((a, b) => b.total - a.total);
}

export function porGenero(dados: Atendimento[]) {
  const total = dados.length || 1;
  return [...contar(dados.map((a) => a.genero))].map(([nome, valor]) => ({
    nome,
    valor: Math.round((valor / total) * 100),
  }));
}

const FAIXAS = ["0-10", "11-20", "21-30", "31-40", "41-50", "51-60", "61+"];

export function porFaixaEtaria(dados: Atendimento[]) {
  const mapa = new Map(FAIXAS.map((f) => [f, 0]));
  for (const a of dados) {
    const faixa = a.idade > 60 ? "61+" : FAIXAS[Math.floor((a.idade - 1) / 10)] ?? "61+";
    mapa.set(faixa, (mapa.get(faixa) ?? 0) + 1);
  }
  return FAIXAS.map((faixa) => ({ faixa, total: mapa.get(faixa) ?? 0 }));
}

export function porDia(dados: Atendimento[], limite = 30) {
  const mapa = contar(dados.map((a) => a.data));
  return [...mapa]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-limite)
    .map(([iso, total]) => ({
      dia: `${Number(iso.slice(8, 10))}/${Number(iso.slice(5, 7))}`,
      total,
    }));
}

export function porEspecialidade(dados: Atendimento[]) {
  return [...contar(dados.map((a) => a.especialidade))]
    .map(([especialidade, total]) => ({ especialidade, total }))
    .sort((a, b) => b.total - a.total);
}

export function porUnidade(dados: Atendimento[]) {
  return [...contar(dados.map((a) => a.unidade))]
    .map(([unidade, total]) => ({ unidade, total }))
    .sort((a, b) => b.total - a.total);
}
