import { contato, ingredienteIds } from '@/lib/dados';
import { linkMapa, noitesAbertas } from '@/lib/loja';
import { Entra } from './Movimento';
import { Horarios, Situacao } from './Situacao';

const numeros = [
  { n: '180 g', t: 'De carne em cada burger', d: 'Blend de acém e peito, moído no dia, só com sal e pimenta.' },
  { n: '15 min', t: 'Da chapa até a mesa', d: 'A carne só vai ao fogo depois que o seu pedido chega.' },
  { n: String(ingredienteIds.length), t: 'Ingredientes para combinar', d: 'Da proteína à pimenta, na ordem que você quiser.' },
  { n: `${noitesAbertas} noites`, t: 'Por semana de chapa acesa', d: 'No salão, para retirar no balcão ou com entrega.' },
];

export function Casa() {
  return (
    <section id="casa" aria-labelledby="t-casa" className="px-margem pt-secao pb-secao">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <Entra><h2 id="t-casa">Fogo alto,<br />sem atalho</h2></Entra>
        <Entra atraso={0.07} className="max-w-md">
          <p className="text-lead">A FireBurguer é uma hamburgueria de chapa aberta: você vê a carne ser prensada, o queijo derreter e o burger ser montado na sua frente.</p>
        </Entra>
      </div>

      <ul className="mt-16 grid grid-cols-4 gap-x-margem gap-y-12 max-lg:grid-cols-2 max-sm:grid-cols-1">
        {numeros.map((x, i) => (
          <li key={x.t}><Entra atraso={i * 0.07}>
            <p className="font-titulo text-[clamp(3.25rem,2rem+3.4vw,5.5rem)] leading-[.9] font-black text-fogo uppercase">{x.n}</p>
            <h3 className="mt-3 font-corpo text-lead font-semibold tracking-normal normal-case">{x.t}</h3>
            <p className="mt-1 max-w-72">{x.d}</p>
          </Entra></li>
        ))}
      </ul>

      <div className="mt-20 grid grid-cols-12 gap-3 max-sm:grid-cols-1">
        <Foto className="col-span-8 aspect-3/2 max-sm:col-span-1" src="chapa" w={1536} h={1024} alt="Carnes na chapa com chamas altas ao fundo e uma espátula prensando uma delas" legenda="Chapa aberta, fogo à vista" />
        <Foto className="col-span-4 max-sm:col-span-1 max-sm:aspect-4/5" src="montagem" w={1024} h={1536} alt="Mãos com luvas pretas colocando a tampa do pão sobre um cheeseburger" legenda="Montado na hora" atraso={0.08} />
        <Foto className="col-span-5 max-sm:col-span-1 max-sm:aspect-square" src="forno" w={1024} h={1024} alt="Assadeira com pães brioche dourados saindo do forno" legenda="Brioche assado de manhã" />
        <Entra className="col-span-7 max-sm:col-span-1" atraso={0.08}>
          <div id="visite" className="grid h-full scroll-mt-24 grid-cols-2 gap-10 rounded-painel bg-painel p-[clamp(24px,3.4vw,52px)] max-lg:grid-cols-1">
            <div className="flex flex-col items-start">
              <h3>Venha comer aqui</h3>
              <div className="mt-5"><Situacao /></div>
              <address className="mt-3 text-lead not-italic">{contato.endereco.map((l) => <span key={l} className="block">{l}</span>)}</address>
              <a href={linkMapa} target="_blank" rel="noopener" className="botao mt-8 bg-tinta text-escuro lg:mt-auto">Ver no mapa</a>
            </div>
            <Horarios />
          </div>
        </Entra>
      </div>
    </section>
  );
}

function Foto({ src, w, h, alt, legenda, className = '', atraso }: { src: string; w: number; h: number; alt: string; legenda: string; className?: string; atraso?: number }) {
  return (
    <Entra className={className} {...(atraso ? { atraso } : {})}>
      <figure className="group relative h-full overflow-hidden rounded-painel">
        <img src={`/img/${src}.webp`} width={w} height={h} alt={alt} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-saida group-hover:scale-[1.03]" />
        <figcaption className="absolute bottom-4 left-4 rounded-full bg-tinta px-5 py-2 font-semibold text-escuro">{legenda}</figcaption>
      </figure>
    </Entra>
  );
}
