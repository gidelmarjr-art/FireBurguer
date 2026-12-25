'use client';
import { AnimatePresence, motion, useAnimate, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ingrediente, paes, type IngredienteId, type PaoId } from '@/lib/dados';
import { empilhar } from '@/lib/pilha';

export interface Peca { chave: number; id: IngredienteId }

const SAIDA = [0.23, 1, 0.32, 1] as const;
const PESO = [0.5, 0, 0.88, 0.6] as const; // cai acelerando
const QUEDA = 0.62; // duração da queda com o amasso; o toque é aos 62%
/** Do clique até o ingrediente encostar, em ms. */
export const TOQUE = QUEDA * 0.62 * 1000;
const VAO = 0.5; // altura da tampa aberta, em larguras de pão
const ERGUE = 0.46; // quanto sobem as camadas acima da que está entrando
const VAO_VAZIO = 0.7; // sem recheio, os dois pães ficam bem separados

interface Props {
  pao: PaoId | null;
  pecas: readonly Peca[];
  /** chave da peça que está caindo: tudo acima dela se levanta para ela entrar */
  entrando: number | null;
  /** tampa suspensa, à espera do próximo ingrediente */
  aberta: boolean;
  /** muda a cada coisa que cai na bancada */
  quedas: number;
}

export function Bancada({ pao, pecas, entrando, aberta, quedas }: Props) {
  const area = useRef<HTMLDivElement>(null);
  const [pilha, animar] = useAnimate<HTMLDivElement>();
  const [caixa, setCaixa] = useState({ w: 0, h: 0 });
  const reduz = useReducedMotion();
  const recheio = useMemo(() => pecas.map((p) => p.id), [pecas]);
  const { camadas, altura } = useMemo(() => empilhar(recheio, pao ?? 'brioche'), [recheio, pao]);

  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setCaixa({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // a pilha inteira sente o peso quando algo encosta: um ingrediente ou a própria tampa
  const amassar = (atraso: number) => {
    if (reduz || !pilha.current) return;
    animar(pilha.current, { transform: ['scale(1, 1)', 'scale(1.02, 0.945)', 'scale(1, 1)'] }, { delay: atraso, duration: 0.3, ease: 'easeOut' });
  };
  useEffect(() => { if (quedas) amassar(TOQUE / 1000); }, [quedas]); // eslint-disable-line
  useEffect(() => { if (!aberta && recheio.length) amassar(0.26); }, [aberta]); // eslint-disable-line

  const U = Math.min(caixa.w * 0.68, 520);
  const vao = !recheio.length ? VAO_VAZIO : aberta ? VAO : 0;
  const escala = U ? Math.min(1, caixa.h / ((altura + vao) * U)) : 1;
  const alto = caixa.h / escala + U * 0.7; // começa a cair de fora da tela
  const nomes = recheio.map((id) => ingrediente(id).nome.toLowerCase()).join(', ');
  const lugarNovo = entrando === null ? -1 : pecas.findIndex((p) => p.chave === entrando) + 1 || -1;
  const chaves = [`base-${pao}`, ...pecas.map((p) => p.chave), `topo-${pao}`];

  return (
    <div ref={area} role="img" aria-label={!pao ? 'Bancada vazia' : nomes ? `Seu burger no pão ${paes[pao].nome}, de baixo para cima: ${nomes}` : `Pão ${paes[pao].nome} aberto, sem recheio`} className="absolute inset-x-0 top-24 bottom-40 max-lg:bottom-48 max-md:top-20 max-md:bottom-30">
      {!pao && (
        <p className="absolute inset-0 grid place-content-center px-margem text-center font-titulo text-[clamp(3rem,1.6rem+5vw,6.5rem)] leading-[.9] font-black text-balance text-[#8f7c6e] uppercase">Tudo começa pelo pão</p>
      )}
      {U > 0 && (
        <motion.div className="absolute bottom-0 left-1/2 origin-bottom" initial={false} animate={{ transform: `scale(${escala})` }} transition={{ duration: reduz ? 0 : 0.5, ease: SAIDA }}>
          <div ref={pilha} className="origin-bottom">
            <AnimatePresence>
              {pao && camadas.map((c, i) => {
                const tampa = i === camadas.length - 1;
                const sobe = tampa ? vao : lugarNovo > 0 && i > lugarNovo ? ERGUE : 0;
                const x = (c.x - c.largura / 2) * U;
                const em = (y: number, giro = 0) => `translate(${x.toFixed(1)}px, ${(-y * U).toFixed(1)}px) rotate(${giro}deg)`;
                const lugar = em(c.base + sobe, tampa && sobe ? -5 : 0);
                const troca = i === 0 && recheio.length > 0; // trocar a base com o burger em cima: só aparece
                return (
                  <motion.div
                    key={chaves[i]}
                    className="absolute bottom-0 left-0"
                    style={{ width: c.largura * U, height: c.altura * U, zIndex: tampa ? 50 : i }}
                    initial={{ opacity: troca ? 0 : 1, transform: lugar }}
                    animate={{ opacity: 1, transform: lugar }}
                    exit={{ opacity: 0, transform: em(c.base + sobe + 0.25), transition: { duration: 0.2, ease: SAIDA } }}
                    transition={reduz ? { duration: 0 } : tampa && !aberta ? { duration: 0.3, ease: PESO } : { type: 'spring', duration: 0.42, bounce: 0.18 }}
                  >
                    <Cai de={troca || reduz ? 0 : alto} giro={i % 2 ? -14 : 12} atraso={tampa ? 0.14 : 0}>
                      <img src={`/img/${c.id}.webp`} alt="" draggable={false} className={`size-full max-w-none select-none ${c.espelho ? '-scale-x-100' : ''} ${tampa && sobe ? 'flutua' : ''}`} />
                    </Cai>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </div>
  );
}

/** Queda única, ao entrar: despenca, amassa no toque e assenta. */
function Cai({ de, giro, atraso, children }: { de: number; giro: number; atraso: number; children: ReactNode }) {
  // guardado na estreia: se a escala mudar no meio, a queda não recomeça
  const [cena] = useState(() => de ? {
    inicio: { transform: `translateY(${-de}px) rotate(${giro}deg) scale(1, 1)` },
    quadros: { transform: [`translateY(${-de}px) rotate(${giro}deg) scale(1, 1)`, 'translateY(0px) rotate(0deg) scale(1, 1)', 'translateY(0px) rotate(0deg) scale(1.06, 0.84)', 'translateY(0px) rotate(0deg) scale(1, 1)'] },
    ritmo: { duration: QUEDA, delay: atraso, times: [0, 0.62, 0.78, 1], ease: [[...PESO], 'easeOut', 'easeInOut'] as [[number, number, number, number], 'easeOut', 'easeInOut'] },
  } : null);
  if (!cena) return <div className="size-full">{children}</div>;
  return <motion.div className="cai size-full origin-bottom" initial={cena.inicio} animate={cena.quadros} transition={cena.ritmo}>{children}</motion.div>;
}
