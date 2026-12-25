'use client';
import { AnimatePresence, motion, useAnimate, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { extras, grupos, ingrediente, ingredienteIds, niveisFogo, type IngredienteId } from '@/lib/dados';
import { resumoPedido } from '@/lib/loja';
import { empilhar, fogoDe, precoDe, reais } from '@/lib/pilha';
import { Faiscas } from './Faiscas';

const MAXIMO = 10;
const DOSE = ['', '', 'dose dupla', 'dose tripla'];
interface Peca { chave: number; id: IngredienteId }

export function Montador({ inicial, nome }: { inicial: readonly IngredienteId[]; nome?: string }) {
  const [pecas, setPecas] = useState<Peca[]>(() => inicial.map((id, chave) => ({ chave, id })));
  const [aviso, setAviso] = useState(nome ? `${nome} na bancada. Mude o que quiser ou peça assim mesmo.` : 'Toque em um ingrediente e ele entra embaixo da tampa. Toque de novo para dobrar.');
  const [qtd, setQtd] = useState<Record<string, number>>({});
  const [subiu, setSubiu] = useState(0); // conta as entradas, para abrir a tampa
  const serie = useRef(inicial.length);
  const calor = useRef(0.1);

  const recheio = useMemo(() => pecas.map((p) => p.id), [pecas]);
  const fogo = fogoDe(recheio);
  const { total, link } = resumoPedido(recheio, qtd);
  const contar = (id: IngredienteId) => recheio.filter((x) => x === id).length;
  useEffect(() => { calor.current = 0.1 + fogo * 0.18; }, [fogo]);

  const por = (id: IngredienteId) => {
    const x = ingrediente(id);
    if (pecas.length >= MAXIMO) return setAviso(`Dez camadas é o limite da casa. Tire uma para pôr ${x.nome.toLowerCase()}.`);
    const n = contar(id) + 1;
    setPecas([...pecas, { chave: serie.current++, id }]);
    setSubiu((v) => v + 1);
    setAviso(n > 1 ? `${x.nome} em ${DOSE[n] ?? 'dose extra'}.` : `${x.nome} no burger.`);
  };
  const tirar = (i: number) => {
    const p = pecas[i];
    if (!p) return;
    setPecas(pecas.filter((_, k) => k !== i));
    setAviso(`${ingrediente(p.id).nome} saiu.`);
  };
  const mudar = (id: string, d: number) => setQtd((q) => ({ ...q, [id]: Math.max(0, (q[id] ?? 0) + d) }));

  return (
    <main id="conteudo" className="grid grid-cols-2 bg-painel max-md:block">
      <section aria-label="Seu burger" className="sticky top-0 z-10 h-svh overflow-hidden bg-fundo max-md:h-[54svh]">
        <Faiscas calor={calor} />
        <Bancada pecas={pecas} recheio={recheio} subiu={subiu} />
        <div className="absolute inset-x-margem bottom-7 flex items-end justify-between gap-4 max-lg:flex-col max-lg:items-stretch max-lg:gap-3 max-md:bottom-2.5 max-md:gap-1">
          <div className="max-md:flex max-md:items-baseline max-md:justify-between">
            <p className="font-titulo text-[clamp(2.5rem,1.6rem+3vw,4.5rem)] leading-none font-black tabular-nums">{reais(total)}</p>
            <p className="mt-2 flex items-center gap-2 text-peq max-md:mt-0">
              {fogo > 0 && <span className="flex gap-0.5">{Array.from({ length: fogo }, (_, i) => <Chama key={i} />)}</span>}{niveisFogo[fogo]}
            </p>
          </div>
          <div className="flex items-center justify-between gap-4">
            <button type="button" className="min-h-11 text-peq underline underline-offset-4 disabled:text-suave disabled:no-underline" disabled={!pecas.length} onClick={() => tirar(pecas.length - 1)}>Desfazer</button>
            <button type="button" className="min-h-11 text-peq underline underline-offset-4 disabled:text-suave disabled:no-underline" disabled={!pecas.length} onClick={() => { setPecas([]); setAviso('Só o pão na bancada. Comece pela proteína.'); }}>Recomeçar</button>
            <a className="botao min-h-12 bg-fogo px-6 text-escuro not-[[href]]:bg-painel2 not-[[href]]:text-suave hover:bg-[#ff8a42] not-[[href]]:hover:bg-painel2" href={link} aria-disabled={!link} target="_blank" rel="noopener">Pedir no WhatsApp</a>
          </div>
        </div>
      </section>

      <div className="px-margem pt-28 pb-24 max-md:pt-10">
        <h1 className="text-h2">Monte o seu</h1>
        <p role="status" className="mt-4 min-h-[3em] max-w-lg">{aviso}</p>
        {grupos.map((g) => (
          <section key={g.id} aria-label={g.nome} className="mt-8">
            <h2 className="text-h3">{g.nome}</h2>
            <ul className="mt-3.5 grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2">
              {ingredienteIds.filter((id) => ingrediente(id).grupo === g.id).map((id) => (
                <Ficha key={id} id={id} n={contar(id)} por={() => por(id)} tirar={() => tirar(recheio.lastIndexOf(id))} />
              ))}
            </ul>
          </section>
        ))}

        <section aria-labelledby="t-junto" className="mt-16">
          <h2 id="t-junto" className="text-h3">Para ir junto</h2>
          <ul className="mt-3.5 grid grid-cols-2 gap-2 max-lg:grid-cols-1">
            {extras.map((x) => {
              const n = qtd[x.id] ?? 0;
              return (
                <li key={x.id} className="flex items-center gap-5 rounded-[24px] bg-brasa p-5">
                  <img src={`/img/${x.id}.webp`} width={x.w} height={x.h} alt="" loading="lazy" className="h-32 w-20 shrink-0 object-contain" />
                  <div>
                    <h3 className="text-[1.625rem]">{x.nome}</h3>
                    <p className="mt-1 leading-snug">{x.frase}</p>
                    <div className="mt-3 inline-flex items-center rounded-full bg-fundo">
                      {n > 0 && <><button type="button" className="size-11" aria-label={`Tirar ${x.nome}`} onClick={() => mudar(x.id, -1)}>−</button><output className="min-w-5 text-center font-semibold tabular-nums">{n}</output></>}
                      <button type="button" className={`min-h-11 font-semibold ${n ? 'w-11' : 'px-5'}`} aria-label={`Adicionar ${x.nome}, ${reais(x.preco)}`} onClick={() => mudar(x.id, 1)}>{n ? '+' : `Pôr por ${reais(x.preco)}`}</button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </main>
  );
}

function Ficha({ id, n, por, tirar }: { id: IngredienteId; n: number; por: () => void; tirar: () => void }) {
  const x = ingrediente(id);
  return (
    <li className={`relative rounded-[20px] transition-colors duration-200 ${n ? 'foco-claro bg-fogo text-escuro' : 'bg-painel2 hover:bg-[#3a2920]'}`}>
      <button type="button" onClick={por} aria-label={`Pôr ${x.nome}, ${reais(x.preco)}${n ? `. No burger: ${n}` : ''}`} className="flex size-full flex-col rounded-[20px] p-3.5 text-left transition-transform duration-150 ease-saida active:scale-[.97]">
        <img src={`/img/icone-${id}.webp`} alt="" width={200} height={100} loading="lazy" className="mb-2.5 h-21 w-full object-contain" />
        <strong className="leading-tight font-semibold">{x.nome}</strong>
        <span className="mt-0.5 text-peq">{reais(x.preco)}</span>
      </button>
      {n > 1 && <span aria-hidden="true" className="absolute top-2.5 right-3.5 font-semibold">{n}x</span>}
      {n > 0 && <button type="button" onClick={tirar} aria-label={`Tirar ${x.nome}`} className="absolute right-1 bottom-1 size-11 text-2xl leading-none">−</button>}
    </li>
  );
}

function Bancada({ pecas, recheio, subiu }: { pecas: readonly Peca[]; recheio: readonly IngredienteId[]; subiu: number }) {
  const area = useRef<HTMLDivElement>(null);
  const [tampa, animar] = useAnimate<HTMLImageElement>();
  const [caixa, setCaixa] = useState({ w: 0, h: 0 });
  const reduz = useReducedMotion();
  const { camadas, altura } = useMemo(() => empilhar(recheio), [recheio]);

  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setCaixa({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const U = Math.min(caixa.w * 0.68, 520);
  // a tampa se abre para a camada entrar
  useEffect(() => {
    if (!subiu || reduz) return;
    const c = animar(tampa.current, { transform: ['translateY(0px) rotate(0deg)', `translateY(${-U * 0.32}px) rotate(5deg)`, 'translateY(0px) rotate(0deg)'] }, { duration: 0.48, times: [0, 0.4, 1], ease: [0.77, 0, 0.175, 1] });
    return () => { c.complete(); };
  }, [subiu]); // eslint-disable-line

  const chaves = ['base', ...pecas.map((p) => p.chave), 'topo'];
  const escala = U ? Math.min(1, caixa.h / (altura * U)) : 1;
  const nomes = recheio.map((id) => ingrediente(id).nome.toLowerCase()).join(', ');

  return (
    <div ref={area} role="img" aria-label={nomes ? `Seu burger, de baixo para cima: ${nomes}` : 'Só o pão, por enquanto'} className="absolute inset-x-0 top-24 bottom-40 max-lg:bottom-48 max-md:top-20 max-md:bottom-30">
      {U > 0 && (
        <motion.div className="absolute bottom-0 left-1/2 origin-bottom" initial={false} animate={{ transform: `scale(${escala})` }} transition={{ duration: 0.42, ease: [0.23, 1, 0.32, 1] }}>
          <AnimatePresence initial={false}>
            {camadas.map((c, i) => {
              const x = (c.x - c.largura / 2) * U;
              const em = (y: number, giro = 0) => `translate(${x.toFixed(1)}px, ${(-y * U).toFixed(1)}px) rotate(${giro}deg)`;
              return (
                <motion.div
                  key={chaves[i]}
                  className="absolute bottom-0 left-0"
                  style={{ width: c.largura * U, height: c.altura * U, zIndex: i }}
                  initial={{ opacity: 0, transform: em(c.base + 0.9, i % 2 ? -8 : 8) }}
                  animate={{ opacity: 1, transform: em(c.base) }}
                  exit={{ opacity: 0, transform: em(c.base + 0.25), transition: { duration: 0.2 } }}
                  transition={{ duration: 0.42, ease: [0.23, 1, 0.32, 1] }}
                >
                  <img ref={c.id === 'pao-topo' ? tampa : undefined} src={`/img/${c.id}.webp`} alt="" draggable={false} className={`size-full max-w-none select-none ${c.espelho ? '-scale-x-100' : ''}`} />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}

function Chama() {
  return (
    <svg viewBox="0 0 14 18" className="h-4.5 w-3.5 fill-fogo" aria-hidden="true">
      <path d="M7.6 0c.5 3-3.9 4.700-5.700 7.800C.3 10.700.6 14.200 3 16.300 2.600 14 3.700 12.300 5.300 11c.1 1.500.7 2.300 1.600 2.900C8 12.600 8 11.200 7.600 9.700c2.300 1.400 3.400 4 2.700 6.700 2.500-1.700 3.900-4.400 3-7.600-.5-1.900-1.700-3-2.400-4.300-.3 1-.7 1.500-1.400 2C9.900 4 9.400 1.700 7.600 0Z" />
    </svg>
  );
}
