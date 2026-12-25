import { faixa } from '@/lib/dados';

export function FaixaCorrida() {
  const volta = [...faixa, ...faixa];
  return (
    <div className="relative z-10 overflow-hidden bg-fogo py-5 text-escuro">
      <ul className="sr-only">{faixa.map((t) => <li key={t}>{t}</li>)}</ul>
      <div className="esteira" aria-hidden="true">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0">
            {volta.map((t, i) => (
              <span key={i} className="flex items-center font-titulo text-h3 font-black whitespace-nowrap uppercase">
                {t}
                <img src="/img/icone-pao-brioche.webp" alt="" width={200} height={96} className="mx-7 h-6 w-auto" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
