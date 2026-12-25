import { ingrediente, pao, precoBase, type IngredienteId, type Medida } from './dados';

export type CamadaId = IngredienteId | keyof typeof pao;

/** Posição de uma camada na pilha montada. Unidade: largura do pão. */
export interface Camada {
  id: CamadaId;
  largura: number;
  altura: number;
  base: number;
  x: number;
  espelho: boolean;
}

const medida = (id: CamadaId): Medida => (id === 'pao-base' || id === 'pao-topo' ? pao[id] : ingrediente(id));

export function empilhar(recheio: readonly IngredienteId[]): { camadas: Camada[]; altura: number } {
  let y = 0;
  let altura = 0;
  const vistos = new Map<CamadaId, number>();
  const camadas = (['pao-base', ...recheio, 'pao-topo'] as CamadaId[]).map((id) => {
    const m = medida(id);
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

export const precoDe = (recheio: readonly IngredienteId[]) =>
  recheio.reduce((t, id) => t + ingrediente(id).preco, precoBase);

export const fogoDe = (recheio: readonly IngredienteId[]) =>
  Math.min(5, recheio.reduce((t, id) => t + (ingrediente(id).fogo ?? 0), 0));

export const reais = (v: number) =>
  `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
