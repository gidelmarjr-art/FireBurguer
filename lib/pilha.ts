import { grupos, ingrediente, maximoPadrao, paes, type IngredienteId, type Medida, type PaoId } from './dados';

export type CamadaId = IngredienteId | `pao-${PaoId}-${'base' | 'topo'}`;

/** Posição de uma camada na pilha montada. Unidade: largura do pão. */
export interface Camada {
  id: CamadaId;
  largura: number;
  altura: number;
  base: number;
  x: number;
  espelho: boolean;
}


export function empilhar(recheio: readonly IngredienteId[], pao: PaoId = 'brioche'): { camadas: Camada[]; altura: number } {
  let y = 0;
  let altura = 0;
  const vistos = new Map<CamadaId, number>();
  const partes: { id: CamadaId; m: Medida }[] = [
    { id: `pao-${pao}-base`, m: paes[pao].base },
    ...recheio.map((id) => ({ id, m: ingrediente(id) })),
    { id: `pao-${pao}-topo`, m: paes[pao].topo },
  ];
  const camadas = partes.map(({ id, m }) => {
    const vez = (vistos.get(id) ?? 0) + 1;
    vistos.set(id, vez);
    const c: Camada = {
      id,
      largura: m.largura,
      altura: m.largura * m.razao,
      base: y - m.sobra,
      // repetidas ganham espelho e um leve desvio, para não parecerem cópia
      x: vez > 1 ? (vez % 2 ? -0.02 : 0.02) : 0,
      espelho: vez % 2 === 0,
    };
    y += m.espessura;
    altura = Math.max(altura, c.base + c.altura);
    return c;
  });
  return { camadas, altura };
}

export const precoDe = (recheio: readonly IngredienteId[], pao: PaoId = 'brioche') =>
  recheio.reduce<number>((t, id) => t + ingrediente(id).preco, paes[pao].preco);

export const maximoDe = (id: IngredienteId) => ingrediente(id).max ?? maximoPadrao;

/** Por que não cabe mais uma porção; undefined = cabe. */
export function barreira(recheio: readonly IngredienteId[], id: IngredienteId): string | undefined {
  const x = ingrediente(id);
  const grupo = grupos.find((g) => g.id === x.grupo);
  if (recheio.filter((r) => r === id).length >= maximoDe(id)) return `${x.nome}: o máximo é ${maximoDe(id)} por burger.`;
  if (grupo && recheio.filter((r) => ingrediente(r).grupo === x.grupo).length >= grupo.limite) {
    return `${grupo.nome}: cabem até ${grupo.limite} por burger. Tire um para trocar.`;
  }
  return undefined;
}

export const fogoDe = (recheio: readonly IngredienteId[]) =>
  Math.min(5, recheio.reduce((t, id) => t + (ingrediente(id).fogo ?? 0), 0));

export const reais = (v: number) =>
  `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;

/* Do que fica junto da carne ao que fica junto da tampa. */
const ORDEM: readonly IngredienteId[] = ['cheddar', 'bacon', 'cebola-caramelizada', 'ovo', 'jalapeno', 'picles', 'cebola', 'tomate', 'alface', 'molho'];
/* Quem escolhe o andar primeiro. Queijo derrete sobre as carnes de baixo; a salada garante o alto. */
const VEZ: readonly IngredienteId[] = ['cheddar', 'tomate', 'alface', 'molho', 'bacon', 'cebola-caramelizada', 'ovo', 'picles', 'jalapeno', 'cebola'];
const NO_ALTO: readonly IngredienteId[] = ['tomate', 'alface', 'molho'];

/**
 * Põe as camadas na ordem de um burger de verdade, qualquer que seja a ordem dos toques.
 * Cada proteína abre um andar, e os recheios se dividem entre os andares para nenhuma carne
 * encostar na outra enquanto houver o que pôr no meio.
 */
export function arrumar<T extends { id: IngredienteId }>(pecas: readonly T[]): T[] {
  const proteinas = pecas.filter((p) => ingrediente(p.id).grupo === 'proteina');
  const andares: { peca: T; copia: number }[][] = Array.from({ length: Math.max(1, proteinas.length) }, () => []);
  const alto = andares.length - 1;
  const copias = new Map<IngredienteId, number>();

  for (const id of VEZ) {
    for (const peca of pecas.filter((p) => p.id === id)) {
      const copia = copias.get(id) ?? 0;
      copias.set(id, copia + 1);
      const tem = (a: number) => andares[a]!.some((x) => x.peca.id === id);
      let destino = alto;
      if (id === 'cheddar') destino = copia % andares.length;
      else if (copia || !NO_ALTO.includes(id)) {
        // o andar mais vazio, de baixo para cima, evitando repetir o ingrediente no mesmo andar
        destino = andares.map((_, a) => a).sort((a, b) => Number(tem(a)) - Number(tem(b)) || andares[a]!.length - andares[b]!.length || a - b)[0]!;
      }
      andares[destino]!.push({ peca, copia: andares[destino]!.filter((x) => x.peca.id === id).length });
    }
  }

  // sobrou carne encostada em carne: desce algo do andar mais cheio
  for (const vazio of andares.slice(0, alto).filter((x) => !x.length)) {
    const cheio = andares.reduce((m, x) => (x.length > m.length ? x : m));
    if (cheio.length > 1) vazio.push({ ...cheio.shift()!, copia: 0 });
  }

  // quentes, depois frescos, depois o molho; repetidos no mesmo andar se alternam com os outros
  const fase = (x: { peca: T; copia: number }) => {
    const { grupo } = ingrediente(x.peca.id);
    if (x.peca.id === 'molho') return x.copia ? 15 : 90;
    return (grupo === 'quente' ? 0 : 20) + x.copia * 5;
  };
  return andares.flatMap((andar, a) => [
    ...proteinas.slice(a, a + 1),
    ...andar.sort((x, y) => fase(x) - fase(y) || ORDEM.indexOf(x.peca.id) - ORDEM.indexOf(y.peca.id)).map((x) => x.peca),
  ]);
}
