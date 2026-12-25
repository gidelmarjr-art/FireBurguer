import { Avaliacoes } from '@/components/Avaliacoes';
import { Banner } from '@/components/Banner';
import { Casa } from '@/components/Casa';
import { Cena } from '@/components/Cena';
import { Duvidas } from '@/components/Duvidas';
import { FaixaCorrida } from '@/components/FaixaCorrida';
import { Favoritos } from '@/components/Favoritos';
import { Rodape } from '@/components/Rodape';
import { Topo } from '@/components/Topo';

export default function Inicio() {
  return (
    <>
      <Topo />
      <main id="conteudo">
        <Cena />
        <FaixaCorrida />
        <Favoritos />
        <Casa />
        <Avaliacoes />
        <Duvidas />
        <Banner />
      </main>
      <Rodape />
    </>
  );
}
