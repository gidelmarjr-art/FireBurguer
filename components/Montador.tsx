'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { extras, grupos, ingrediente, ingredienteIds, niveisFogo, paes, paoIds, type IngredienteId, type PaoId } from '@/lib/dados';
import { resumoPedido } from '@/lib/loja';
import { arrumar, barreira, fogoDe, maximoDe, reais } from '@/lib/pilha';
import { Bancada, TOQUE, type Peca } from './Bancada';
import { Faiscas } from './Faiscas';

const DOSE = ['', '', 'dose dupla', 'dose tripla'];
/** Sem novidade por este tempo, a tampa desce e fecha o burger. */
const ESPERA = 1300;

export function Montador() {
  const [pao, setPao] = useState<PaoId | null>(null);
  const [pecas, setPecas] = useState<Peca[]>([]);
  const [aberta, setAberta] = useState(true);
  const [quedas, setQuedas] = useState(0);
  const [entrando, setEntrando] = useState<number | null>(null);
  const [aviso, setAviso] = useState('Comece pelo pão. Depois toque nos ingredientes, em qualquer ordem: cada um cai na camada certa. Para retirar, use o botão de menos.');
  const [qtd, setQtd] = useState<Record<string, number>>({});
  const serie = useRef(0);
  const calor = useRef(0.1);

  const recheio = useMemo(() => pecas.map((p) => p.id), [pecas]); // na ordem dos toques
  const camadas = useMemo(() => arrumar(pecas), [pecas]); // na ordem do burger
  const fogo = fogoDe(recheio);
  const { total, link } = resumoPedido(pao, camadas.map((p) => p.id), qtd);
  const contar = (id: IngredienteId) => recheio.filter((x) => x === id).length;

  // faíscas: um fogo de base pela pimenta e um estouro a cada toque na bancada
  useEffect(() => { calor.current = 0.1 + fogo * 0.18; }, [fogo]);
  useEffect(() => {
    if (!quedas) return;
    const base = 0.1 + fogo * 0.18;
    const a = setTimeout(() => { calor.current = 4; }, TOQUE);
    const b = setTimeout(() => { calor.current = base; }, TOQUE + 180);
    return () => { clearTimeout(a); clearTimeout(b); calor.current = base; };
  }, [quedas]); // eslint-disable-line

  useEffect(() => {
    if (entrando === null) return;
    const t = setTimeout(() => setEntrando(null), TOQUE + 40);
    return () => clearTimeout(t);
  }, [entrando]);

  // sem recheio a tampa nunca encosta na base; com recheio ela espera o próximo e depois fecha
  useEffect(() => {
    if (!recheio.length) { setAberta(true); return; }
    const t = setTimeout(() => setAberta(false), ESPERA);
    return () => clearTimeout(t);
  }, [recheio, pao]);

  const escolher = (id: PaoId) => {
    if (id === pao) return;
    setPao(id);
    setAberta(true);
    setQuedas((v) => v + 1);
    setAviso(recheio.length ? `Pão trocado: ${paes[id].nome}.` : `${paes[id].nome} na bancada. Agora o recheio.`);
  };
  const por = (id: IngredienteId) => {
    const x = ingrediente(id);
    if (!pao) {
      setAviso(`Escolha o pão primeiro, para ${x.nome.toLowerCase()} ter onde cair.`);
      document.getElementById('paes')?.scrollIntoView({ block: 'center' });
      return;
    }
    const cheio = barreira(recheio, id);
    if (cheio) return setAviso(cheio);
    const n = contar(id) + 1;
    const chave = serie.current++;
    setPecas([...pecas, { chave, id }]);
    setEntrando(chave);
    setAberta(true);
    setQuedas((v) => v + 1);
    setAviso(n > 1 ? `${x.nome} em ${DOSE[n] ?? 'dose extra'}.` : `${x.nome} no burger.`);
  };
  const tirar = (i: number) => {
    const p = pecas[i];
    if (!p) return;
    setPecas(pecas.filter((_, k) => k !== i));
    setAviso(`${ingrediente(p.id).nome} saiu.`);
  };
  const limpar = () => { setPecas([]); setPao(null); setAviso('Bancada limpa. Comece pelo pão.'); };
  const mudar = (id: string, d: number) => setQtd((q) => ({ ...q, [id]: Math.max(0, (q[id] ?? 0) + d) }));

  return (
    <main id="conteudo" className="grid grid-cols-2 bg-painel max-md:block">
      <section aria-label="Seu burger" className="sticky top-0 z-10 h-svh overflow-hidden bg-fundo max-md:h-[54svh]">
        <Faiscas calor={calor} />
        <Bancada pao={pao} pecas={camadas} entrando={entrando} aberta={aberta} quedas={quedas} />
        <div className="absolute inset-x-margem bottom-7 flex items-end justify-between gap-4 max-lg:flex-col max-lg:items-stretch max-lg:gap-3 max-md:bottom-2.5 max-md:gap-1">
          <div className="max-md:flex max-md:items-baseline max-md:justify-between">
            <p className="font-titulo text-[clamp(2.5rem,1.6rem+3vw,4.5rem)] leading-none font-black tabular-nums">{reais(total)}</p>
            <p className="mt-2 flex items-center gap-2 text-peq max-md:mt-0">
              {fogo > 0 && <span className="flex gap-0.5">{Array.from({ length: fogo }, (_, i) => <Chama key={i} />)}</span>}{pao ? niveisFogo[fogo] : 'Nada na bancada'}
            </p>
          </div>
          <div className="flex items-center justify-between gap-4">
            <button type="button" className="min-h-11 text-peq underline underline-offset-4 disabled:text-suave disabled:no-underline" disabled={!pao} onClick={() => (pecas.length ? tirar(pecas.length - 1) : limpar())}>Desfazer</button>
            <button type="button" className="min-h-11 text-peq underline underline-offset-4 disabled:text-suave disabled:no-underline" disabled={!pao} onClick={limpar}>Recomeçar</button>
            <a className="botao min-h-12 bg-fogo px-6 text-escuro not-[[href]]:bg-painel2 not-[[href]]:text-suave hover:bg-[#ff8a42] not-[[href]]:hover:bg-painel2" href={link} aria-disabled={!link} target="_blank" rel="noopener">Pedir no WhatsApp</a>
          </div>
        </div>
      </section>

      <div className="px-margem pt-28 pb-24 max-md:pt-10">
        <h1 className="text-h2">Monte o seu</h1>
        <p role="status" className="mt-4 min-h-[3em] max-w-lg">{aviso}</p>
        <section aria-labelledby="t-paes" id="paes" className="mt-8 scroll-mt-28">
          <h2 id="t-paes" className="text-h3">Pão</h2>
          <ul className="mt-3.5 grid grid-cols-[repeat(auto-fill,minmax(106px,1fr))] gap-2">
            {paoIds.map((id) => (
              <li key={id} className={`relative rounded-[20px] transition-colors duration-200 ${id === pao ? 'foco-claro bg-fogo text-escuro' : 'bg-painel2 hover:bg-[#3a2920]'}`}>
                <button type="button" aria-pressed={id === pao} onClick={() => escolher(id)} className="flex size-full flex-col rounded-[20px] p-3.5 text-left transition-transform duration-150 ease-saida active:scale-[.97]">
                  <img src={`/img/icone-pao-${id}.webp`} alt="" width={200} height={120} className="mb-2.5 h-18 w-full object-contain" />
                  <strong className="leading-tight font-semibold">{paes[id].nome}</strong>
                  <span className={`mt-0.5 min-h-10 text-peq ${id === pao && !recheio.length ? 'invisible' : ''}`}>{reais(paes[id].preco)}</span>
                </button>
                {id === pao && !recheio.length && (
                  <button type="button" onClick={limpar} aria-label={`Tirar ${paes[id].nome}`} className="absolute inset-x-2 bottom-2 min-h-11 rounded-full bg-escuro text-peq font-semibold text-tinta transition-transform duration-150 ease-saida active:scale-[.97]">Tirar</button>
                )}
              </li>
            ))}
          </ul>
        </section>

        {grupos.map((g) => {
          const usados = recheio.filter((id) => ingrediente(id).grupo === g.id).length;
          return (
            <section key={g.id} aria-label={g.nome} className="mt-10">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="text-h3">{g.nome}</h2>
                <p className="tabular-nums">{usados ? `${usados} de ${g.limite}` : `Até ${g.limite}`}</p>
              </div>
              <ul className={GRADE}>
                {ingredienteIds.filter((id) => ingrediente(id).grupo === g.id).map((id) => (
                  <Ficha key={id} id={id} n={contar(id)} parada={!pao || !!barreira(recheio, id)} por={() => por(id)} tirar={() => tirar(recheio.lastIndexOf(id))} />
                ))}
              </ul>
            </section>
          );
        })}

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

const GRADE = 'mt-3.5 grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2';

function Ficha({ id, n, parada, por, tirar }: { id: IngredienteId; n: number; parada: boolean; por: () => void; tirar: () => void }) {
  const x = ingrediente(id);
  const max = maximoDe(id);
  return (
    <li className={`relative rounded-[20px] transition-colors duration-200 ${n ? 'foco-claro bg-fogo text-escuro' : parada ? 'bg-painel2' : 'bg-painel2 hover:bg-[#3a2920]'}`}>
      <button type="button" onClick={por} aria-disabled={parada} aria-label={`Pôr ${x.nome}, ${reais(x.preco)}${n ? `. No burger: ${n} de ${max}` : ''}`} className="flex size-full flex-col rounded-[20px] p-3.5 text-left transition-transform duration-150 ease-saida active:scale-[.97] aria-disabled:cursor-not-allowed aria-disabled:active:scale-100">
        <img src={`/img/icone-${id}.webp`} alt="" width={200} height={100} loading="lazy" className={`mt-4 mb-2 h-18 w-full object-contain transition-opacity duration-200 ${parada && !n ? 'opacity-35' : ''}`} />
        <strong className="leading-tight font-semibold">{x.nome}</strong>
        <span className={`mt-0.5 min-h-10 text-peq ${n ? 'invisible' : ''}`}>{reais(x.preco)}</span>
      </button>
      {n > 0 && (
        <>
          <span aria-hidden="true" className="absolute top-2.5 right-3.5 text-peq font-semibold tabular-nums">{reais(x.preco)}</span>
          <div className="absolute inset-x-2 bottom-2 flex items-center justify-between rounded-full bg-escuro text-tinta">
            <button type="button" aria-label={`Tirar ${x.nome}`} className={PASSO}
              onClick={(e) => {
                // na última porção este botão some: o foco volta para o cartão
                if (n === 1) e.currentTarget.closest('li')?.querySelector('button')?.focus({ preventScroll: true });
                tirar();
              }}><Sinal /></button>
            <span aria-hidden="true" className="text-peq font-semibold whitespace-nowrap tabular-nums">{n} de {max}</span>
            <button type="button" aria-label={`Pôr mais ${x.nome}`} aria-disabled={parada} className={`${PASSO} aria-disabled:opacity-35`} onClick={por}><Sinal mais /></button>
          </div>
        </>
      )}
    </li>
  );
}

const PASSO = 'grid size-11 shrink-0 place-items-center rounded-full transition-transform duration-150 ease-saida active:scale-90';

function Sinal({ mais }: { mais?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
      <path d={mais ? 'M5 12h14M12 5v14' : 'M5 12h14'} />
    </svg>
  );
}

function Chama() {
  return (
    <svg viewBox="0 0 14 18" className="h-4.5 w-3.5 fill-fogo" aria-hidden="true">
      <path d="M7.6 0c.5 3-3.9 4.700-5.700 7.800C.3 10.700.6 14.200 3 16.300 2.600 14 3.700 12.300 5.300 11c.1 1.500.7 2.300 1.600 2.900C8 12.600 8 11.200 7.600 9.700c2.300 1.400 3.400 4 2.700 6.700 2.500-1.700 3.900-4.400 3-7.600-.5-1.900-1.700-3-2.400-4.300-.3 1-.7 1.500-1.400 2C9.900 4 9.400 1.700 7.600 0Z" />
    </svg>
  );
}
