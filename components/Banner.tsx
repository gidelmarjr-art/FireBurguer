'use client';
import { useScroll, useSpring, useTransform } from 'motion/react';
import Link from 'next/link';
import { useRef } from 'react';
import type { IngredienteId } from '@/lib/dados';
import { Entra } from './Movimento';
import { Pilha } from './Pilha';

const RECHEIO: readonly IngredienteId[] = ['carne', 'cheddar', 'bacon', 'cebola', 'tomate', 'alface'];

/** Chamada para o montador: o burger se fecha sobre o fogo enquanto o banner sobe. */
export function Banner() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'center 45%'] });
  const folga = useSpring(useTransform(scrollYProgress, [0, 1], [0.9, 0]), { stiffness: 140, damping: 26 });
  return (
    <section ref={ref} aria-labelledby="t-banner" className="relative mx-2 overflow-hidden rounded-painel bg-black">
      {/* o meio da foto, onde as labaredas começam, fica logo abaixo do texto */}
      <div className="absolute top-[58%] left-1/2 w-[max(100%,1500px)] -translate-1/2">
        <img src="/img/chamas.webp" width={1536} height={1024} alt="" loading="lazy" className="chamas h-auto w-full" />
      </div>
      <div className="relative grid min-h-[min(92svh,820px)] grid-cols-2 items-center gap-margem px-margem py-16 max-md:grid-cols-1 max-md:pt-14 max-md:pb-10">
        <Entra className="self-start md:pt-8">
          <h2 id="t-banner">Monte o seu<br />do zero</h2>
          <p className="mt-6 max-w-96 text-lead">Escolha a carne, dobre o queijo, carregue na pimenta. O burger cresce na tela e o preço acompanha.</p>
          <Link href="/monte" className="botao mt-8 bg-fogo text-escuro hover:bg-[#ff8a42]">Monte o seu</Link>
        </Entra>
        <div className="mx-auto w-[min(76%,54svh,470px)] self-end pt-24 max-md:pt-40"><Pilha recheio={RECHEIO} folga={folga} /></div>
      </div>
    </section>
  );
}
