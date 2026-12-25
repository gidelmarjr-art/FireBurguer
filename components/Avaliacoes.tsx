'use client';
import { useState } from 'react';
import { avaliacoes, type Avaliacao } from '@/lib/dados';
import { linkWhatsApp } from '@/lib/loja';
import { Entra } from './Movimento';

const LINHAS = 3;
const linhas = Array.from({ length: LINHAS }, (_, l) => avaliacoes.filter((_, i) => i % LINHAS === l));

export function Avaliacoes() {
  const [parada, setParada] = useState(false);
  return (
    <section id="avaliacoes" aria-labelledby="t-avaliacoes" className="foco-escuro mx-2 overflow-hidden rounded-painel bg-tinta pt-secao pb-[clamp(56px,7vw,104px)] text-escuro">
      <div className="flex flex-wrap items-end justify-between gap-8 px-margem">
        <Entra><h2 id="t-avaliacoes">Quem já provou</h2></Entra>
        <Entra atraso={0.07}>
          <a href={linkWhatsApp('Oi, FireBurguer! Quero deixar a minha avaliação:')} target="_blank" rel="noopener" className="botao bg-escuro text-tinta">Deixar a minha</a>
        </Entra>
      </div>
      <ul className="sr-only">
        {avaliacoes.map((a, i) => <li key={i}>{a.nome}, {a.contexto}: {a.texto}</li>)}
      </ul>
      <div className={`esteiras mt-14 space-y-3 ${parada ? 'parada' : ''}`} aria-hidden="true">
        {linhas.map((linha, l) => (
          <div key={l} className={`esteira ${l % 2 ? 'volta' : ''}`} style={{ '--tempo': `${64 + l * 14}s` } as React.CSSProperties}>
            {[0, 1].map((k) => (
              <div key={k} className="flex shrink-0">
                {[...linha, ...linha].map((a, i) => <Cartao key={i} a={a} />)}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="mt-8 px-margem motion-reduce:hidden">
        <button type="button" onClick={() => setParada(!parada)} aria-pressed={parada} className="min-h-11 font-semibold underline underline-offset-4">
          {parada ? 'Retomar o movimento' : 'Pausar o movimento'}
        </button>
      </div>
    </section>
  );
}

function Cartao({ a }: { a: Avaliacao }) {
  return (
    <div className="mr-3 flex w-[min(26rem,82vw)] gap-4 rounded-[24px] bg-white p-6">
      <span className="grid size-14 shrink-0 place-items-center rounded-full bg-fogo/20"><img src={`/img/icone-${a.icone}.webp`} alt="" width={200} height={100} className="w-11" /></span>
      <div>
        <p><strong className="font-semibold">{a.nome}</strong>, {a.contexto.toLowerCase()}</p>
        {a.nota && <p className="text-[#b8480a]">{'★'.repeat(a.nota)}</p>}
        <p className="mt-1.5">{a.texto}</p>
      </div>
    </div>
  );
}
