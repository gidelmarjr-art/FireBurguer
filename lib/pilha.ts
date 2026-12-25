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
