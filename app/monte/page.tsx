import type { Metadata } from 'next';
import { Montador } from '@/components/Montador';
import { Topo } from '@/components/Topo';

export const metadata: Metadata = {
  title: 'Monte o seu burger',
  description: 'Escolha o pão, a carne, o queijo, a salada e o molho, veja o burger se montar e peça pelo WhatsApp.',
};

export default function Monte() {
  return (
    <>
      <Topo />
      <Montador />
    </>
  );
}
