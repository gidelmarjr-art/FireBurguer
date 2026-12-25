import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Montador } from '@/components/Montador';
import { Topo } from '@/components/Topo';
import { burgers } from '@/lib/dados';

type Props = { params: Promise<{ burger: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => burgers.map((b) => ({ burger: b.id }));

const achar = async ({ params }: Props) => {
  const { burger } = await params;
  return burgers.find((b) => b.id === burger);
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const b = await achar(props);
  return b ? { title: `${b.nome}, do seu jeito`, description: b.frase } : {};
}

export default async function MonteBurger(props: Props) {
  const b = await achar(props);
  if (!b) notFound();
  return (
    <>
      <Topo />
      <Montador inicial={b.recheio} nome={b.nome} />
    </>
  );
}
