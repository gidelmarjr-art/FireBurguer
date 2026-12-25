'use client';
import { AnimatePresence, animate, motion, useInView, useMotionValue, useReducedMotion, useTransform, type MotionValue } from 'motion/react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { burgers, type Burger } from '@/lib/dados';
import { linkFavorito } from '@/lib/loja';
import { precoDe, reais } from '@/lib/pilha';
import { Pilha } from './Pilha';

const N = burgers.length;
const SAIDA = [0.23, 1, 0.32, 1] as const;
const mod = (v: number) => ((v % N) + N) % N;
/** Distância com sinal até o centro, dando a volta pelo lado mais curto. */
const volta = (v: number) => mod(v + N / 2) - N / 2;

/** Carrossel em arco: os burgers montados deslizam e o nome aparece atrás deles. */
export function Favoritos() {
  const [alvo, setAlvo] = useState(0); // cresce sem limite; o índice é alvo mod N
  const pos = useMotionValue(0);
  const arco = useRef<HTMLDivElement>(null);
  const visto = useInView(arco, { once: true, amount: 0.2 });
  const [passo, setPasso] = useState(420);
  const reduz = useReducedMotion();
  const indice = mod(alvo);
  const atual = burgers[indice]!;
  const escuro = atual.texto === 'escuro';

  useEffect(() => {
    const el = arco.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      setPasso(w <= 900 ? w * 0.66 : Math.min(w * 0.27, 520));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const ir = (novo: number, velocidade = 0) => {
    setAlvo(novo);
    if (reduz) pos.set(novo);
    else animate(pos, novo, { type: 'spring', duration: 0.65, bounce: 0.12, velocity: velocidade });
  };

  const inicio = useRef(0);
  const arrastou = useRef(false);

  return (
    <section
      id="favoritos"
      aria-labelledby="t-favoritos"
      className={`relative flex min-h-[max(100svh,640px)] -scroll-mt-18 flex-col overflow-hidden pt-24 transition-colors duration-400 ${escuro ? 'foco-escuro text-escuro' : 'foco-claro text-tinta'}`}
      style={{ backgroundColor: atual.fundo }}
    >
      <h2 id="t-favoritos" className="relative z-20 px-margem text-center text-[clamp(2rem,1.5rem+2vw,3.5rem)]">Os favoritos da casa</h2>

      <motion.div
        ref={arco}
        className="relative min-h-0 flex-1 cursor-grab touch-pan-y select-none active:cursor-grabbing"
        onPanStart={() => { inicio.current = pos.get(); arrastou.current = true; }}
        onPan={(_, i) => pos.set(inicio.current - i.offset.x / passo)}
        onPanEnd={(_, i) => {
          const solto = pos.get() - (i.velocity.x / passo) * 0.18;
          const destino = Math.max(inicio.current - 2, Math.min(inicio.current + 2, solto));
          ir(Math.round(destino), -i.velocity.x / passo);
          setTimeout(() => { arrastou.current = false; }, 0);
        }}
      >
        <Palavra nome={atual.nome} />
        {burgers.map((b, i) => (
          <Item key={b.id} b={b} i={i} pos={pos} passo={passo} visto={visto} ativo={i === indice}
            aoClicar={() => { if (!arrastou.current) ir(alvo + Math.round(volta(i - alvo))); }} />
        ))}
      </motion.div>

      <div className="relative z-20 mx-auto flex w-full max-w-3xl items-start justify-between px-2">
        <Seta lado="anterior" aoClicar={() => ir(alvo - 1)} />
        <div className="text-center" aria-live="polite">
          <motion.div key={atual.id} initial={{ opacity: 0, transform: 'translateY(8px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }} transition={{ duration: 0.28, ease: SAIDA }}>
            <h3>{atual.nome}, {reais(precoDe(atual.recheio))}</h3>
            <p className="mx-auto mt-2 min-h-[3em] max-w-88 text-balance md:min-h-0">{atual.frase}</p>
          </motion.div>
          <Link href="/monte" className={`botao mt-5 ${escuro ? 'bg-escuro text-tinta' : 'bg-tinta text-escuro'}`}>
            Monte o seu
          </Link>
          <a href={linkFavorito(atual)} target="_blank" rel="noopener" className="mx-auto mt-1 flex min-h-11 w-fit items-center font-semibold underline underline-offset-4">Pedir o {atual.nome}</a>
        </div>
        <Seta lado="próximo" aoClicar={() => ir(alvo + 1)} />
      </div>

      <div className={`relative z-20 mx-margem mt-3 mb-7 h-1.5 overflow-hidden rounded-full ${escuro ? 'bg-escuro/20' : 'bg-tinta/25'}`} aria-hidden="true">
        <div className="h-full rounded-full bg-current transition-transform duration-500 ease-saida" style={{ width: `${100 / N}%`, transform: `translateX(${indice * 100}%)` }} />
      </div>
    </section>
  );
}

function Palavra({ nome }: { nome: string }) {
  return (
    <p aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 flex justify-center font-titulo text-[min(25vw,38svh)] leading-none font-black tracking-tight uppercase max-md:top-[4%] max-md:text-[31vw]">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={nome} className="flex" initial="entra" animate="fica" exit="sai" transition={{ staggerChildren: 0.03 }}>
          {[...nome].map((l, i) => (
            <span key={i} className="overflow-hidden pt-[.12em]">
              <motion.span className="block text-tinta" variants={{
                entra: { transform: 'translateY(115%)' },
                fica: { transform: 'translateY(0%)', transition: { duration: 0.5, ease: SAIDA } },
                sai: { transform: 'translateY(-125%)', transition: { duration: 0.16, ease: SAIDA } },
              }}>{l}</motion.span>
            </span>
          ))}
        </motion.span>
      </AnimatePresence>
    </p>
  );
}

function Item({ b, i, pos, passo, visto, ativo, aoClicar }: { b: Burger; i: number; pos: MotionValue<number>; passo: number; visto: boolean; ativo: boolean; aoClicar: () => void }) {
  const folga = useMotionValue(0);
  const reduz = useReducedMotion();
  const estreou = useRef(false);

  // chega ao centro ainda aberto e se fecha: o burger termina de se montar ali
  useEffect(() => {
    if (!estreou.current) { estreou.current = true; return; }
    if (reduz) return;
    const c = ativo
      ? animate(folga, [folga.get(), 0.3, 0], { duration: 0.8, times: [0, 0.42, 1], ease: ['easeOut', [0.77, 0, 0.175, 1]] })
      : animate(folga, 0, { duration: 0.25 });
    return () => c.stop();
  }, [ativo, folga, reduz]);

  const transform = useTransform(pos, (p) => {
    const d = volta(i - p), m = Math.abs(d);
    const x = Math.sign(d) * passo * (m - 0.07 * m * m);
    return `translate(-50%, 0) translate3d(${x.toFixed(1)}px, ${(m * m * 5).toFixed(2)}%, 0) rotate(${(d * 5).toFixed(2)}deg) scale(${Math.max(0.5, 1 - m * 0.2).toFixed(3)})`;
  });
  const zIndex = useTransform(pos, (p) => 10 - Math.round(Math.abs(volta(i - p)) * 2));
  const visibility = useTransform(pos, (p) => (Math.abs(volta(i - p)) > 2.6 ? 'hidden' : 'visible'));

  return (
    <motion.div className="absolute bottom-[5%] left-1/2 w-[min(25vw,42svh)] origin-bottom max-md:w-[min(66vw,42svh)]" style={{ transform, zIndex, visibility }}
      onClick={aoClicar}
      onHoverStart={() => { if (ativo && !reduz) animate(folga, 0.2, { type: 'spring', duration: 0.5, bounce: 0.2 }); }}
      onHoverEnd={() => { if (!reduz) animate(folga, 0, { type: 'spring', duration: 0.45, bounce: 0.1 }); }}
    >
      <motion.div
        className="origin-bottom"
        initial={{ opacity: 0, transform: 'scale(0.7)' }}
        animate={visto ? { opacity: 1, transform: 'scale(1)' } : {}}
        transition={{ type: 'spring', duration: 0.8, bounce: 0.22, delay: Math.abs(volta(i)) * 0.08 }}
      >
        <div className="absolute inset-x-[6%] -bottom-[4%] h-[12%] rounded-[50%] bg-black/45 blur-lg" />
        <div className={ativo ? 'flutua' : ''}><Pilha recheio={b.recheio} folga={folga} /></div>
      </motion.div>
    </motion.div>
  );
}

function Seta({ lado, aoClicar }: { lado: 'anterior' | 'próximo'; aoClicar: () => void }) {
  return (
    <button type="button" onClick={aoClicar} aria-label={lado === 'anterior' ? 'Burger anterior' : 'Próximo burger'} className="grid size-14 shrink-0 place-items-center rounded-full transition-transform duration-150 ease-saida active:scale-90">
      <svg viewBox="0 0 24 24" className={`size-7 ${lado === 'anterior' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h16M13 5l7 7-7 7" /></svg>
    </button>
  );
}
