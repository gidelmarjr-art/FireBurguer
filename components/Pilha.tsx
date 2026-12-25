'use client';
import { motion, useTransform, type MotionValue } from 'motion/react';
import { useMemo } from 'react';
import type { IngredienteId } from '@/lib/dados';
import { empilhar, type Camada } from '@/lib/pilha';

interface Props {
  recheio: readonly IngredienteId[];
  /** Quanto a tampa sobe, em larguras de pão; as camadas se dividem no espaço. 0 = montado. */
  folga: MotionValue<number>;
  rotulo?: string;
}

/** Burger em camadas. Ocupa a largura do pai; a altura vem do recheio. */
export function Pilha({ recheio, folga, rotulo }: Props) {
  const { camadas, altura } = useMemo(() => empilhar(recheio), [recheio]);
  return (
    <div className="relative w-full" style={{ aspectRatio: 1 / altura }} {...(rotulo ? { role: 'img', 'aria-label': rotulo } : { 'aria-hidden': true })}>
      {camadas.map((c, i) => <Fatia key={i} c={c} i={i} n={camadas.length} total={altura} folga={folga} />)}
    </div>
  );
}

function Fatia({ c, i, n, total, folga }: { c: Camada; i: number; n: number; total: number; folga: MotionValue<number> }) {
  const transform = useTransform(folga, (f) => {
    const sobe = (f * i) / (n - 1) / c.altura;
    const gira = f * 7 * (i % 2 ? -1 : 1) * (i ? 1 : 0);
    return `translateY(${(-sobe * 100).toFixed(2)}%) rotate(${gira.toFixed(2)}deg) scaleX(${c.espelho ? -1 : 1})`;
  });
  return (
    <motion.img
      src={`/img/${c.id}.webp`}
      alt=""
      draggable={false}
      loading="lazy"
      className="absolute max-w-none select-none"
      style={{
        width: `${c.largura * 100}%`,
        height: `${(c.altura / total) * 100}%`,
        left: `${(0.5 + c.x - c.largura / 2) * 100}%`,
        bottom: `${(c.base / total) * 100}%`,
        transform,
      }}
    />
  );
}
