import Link from 'next/link';
import type { ReactNode } from 'react';
import { burgers, contato } from '@/lib/dados';
import { linkFavorito, linkInstagram, linkMapa, linkTelefone, linkWhatsApp } from '@/lib/loja';
import { Horarios } from './Situacao';

const LINK = 'inline-block py-1.5 underline-offset-4 hover:underline';

export function Rodape() {
  return (
    <footer className="foco-escuro mx-2 mt-2 overflow-hidden rounded-t-painel bg-fogo px-margem pt-20 text-escuro">
      <div className="grid grid-cols-4 gap-x-margem gap-y-12 max-lg:grid-cols-2 max-sm:grid-cols-1">
        <Coluna titulo="O site">
          <Link className={LINK} href="/#favoritos">Favoritos da casa</Link>
          <Link className={LINK} href="/monte">Monte o seu</Link>
          <Link className={LINK} href="/#casa">A casa</Link>
          <Link className={LINK} href="/#avaliacoes">Avaliações</Link>
          <Link className={LINK} href="/#duvidas">Dúvidas</Link>
        </Coluna>
        <Coluna titulo="Burgers">
          {burgers.map((b) => <a key={b.id} className={LINK} href={linkFavorito(b)} target="_blank" rel="noopener" aria-label={`Pedir ${b.nome} no WhatsApp`}>{b.nome}</a>)}
        </Coluna>
        <Coluna titulo="Contato">
          <a className={LINK} href={linkWhatsApp('Oi, FireBurguer!')} target="_blank" rel="noopener">WhatsApp</a>
          <a className={LINK} href={linkTelefone}>{contato.telefone}</a>
          <a className={LINK} href={linkInstagram} target="_blank" rel="noopener">@{contato.instagram}</a>
          <a className={LINK} href={linkMapa} target="_blank" rel="noopener">{contato.endereco.join(', ')}</a>
        </Coluna>
        <div><h3>Horário</h3><div className="mt-4"><Horarios /></div></div>
      </div>
      <div className="@container mt-16"><p aria-hidden="true" className="text-center font-titulo text-[19.2cqw] leading-[.8] font-black whitespace-nowrap uppercase">FireBurguer</p></div>
      <p className="py-6">© 2026 FireBurguer. Imagens ilustrativas.</p>
    </footer>
  );
}

function Coluna({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <div><h3>{titulo}</h3><div className="mt-4 flex flex-col items-start">{children}</div></div>;
}
