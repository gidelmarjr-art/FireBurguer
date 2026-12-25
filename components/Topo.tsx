'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';

const LINKS = [
  ['/#favoritos', 'Favoritos'],
  ['/#casa', 'A casa'],
  ['/#avaliacoes', 'Avaliações'],
  ['/#duvidas', 'Dúvidas'],
] as const;

export function Topo() {
  const [aberto, setAberto] = useState(false);
  useEffect(() => {
    if (!aberto) return;
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') setAberto(false); };
    addEventListener('keydown', tecla);
    return () => removeEventListener('keydown', tecla);
  }, [aberto]);

  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-fundo">
      <div className="flex h-18 items-center justify-between px-margem md:grid md:grid-cols-[1fr_auto_1fr]">
        <Link href="/" className="justify-self-start font-titulo text-[1.75rem] leading-none font-black uppercase">FireBurguer</Link>
        <nav aria-label="Principal" className="hidden gap-8 md:flex">
          {LINKS.map(([href, t]) => <Link key={href} href={href} className="py-2.5 transition-colors duration-150 hover:text-fogo">{t}</Link>)}
        </nav>
        <div className="flex items-center gap-2 justify-self-end">
          <Link href="/monte" className="botao min-h-11 bg-fogo px-5 text-peq text-escuro hover:bg-[#ff8a42]">Monte o seu</Link>
          <button type="button" className="grid size-11 place-items-center md:hidden" aria-expanded={aberto} aria-controls="menu" aria-label={aberto ? 'Fechar menu' : 'Abrir menu'} onClick={() => setAberto(!aberto)}>
            <svg viewBox="0 0 24 24" className="size-7" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
              <path d="M4 8h16" className={`origin-center transition-transform duration-200 ease-saida ${aberto ? 'translate-y-1 rotate-45' : ''}`} />
              <path d="M4 16h16" className={`origin-center transition-transform duration-200 ease-saida ${aberto ? '-translate-y-1 -rotate-45' : ''}`} />
            </svg>
          </button>
        </div>
      </div>
      <nav id="menu" aria-label="Menu" hidden={!aberto} className="px-margem pt-2 pb-8 md:hidden">
        {LINKS.map(([href, t]) => <Link key={href} href={href} onClick={() => setAberto(false)} className="block py-2 font-titulo text-[2.75rem] leading-none font-black uppercase">{t}</Link>)}
      </nav>
    </header>
  );
}
