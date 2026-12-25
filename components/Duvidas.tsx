import { duvidas } from '@/lib/dados';
import { linkWhatsApp } from '@/lib/loja';
import { Entra } from './Movimento';
import { Situacao } from './Situacao';

export function Duvidas() {
  return (
    <section id="duvidas" aria-labelledby="t-duvidas" className="grid grid-cols-[5fr_7fr] gap-margem px-margem py-secao max-md:grid-cols-1">
      <div className="md:sticky md:top-28 md:self-start">
        <Entra>
          <h2 id="t-duvidas">Antes de pedir</h2>
          <div className="mt-9 max-w-88 rounded-painel bg-painel p-7">
            <h3>Fale com a gente</h3>
            <p className="mt-3">Faltou alguma resposta? Mande uma mensagem e a cozinha responde.</p>
            <div className="mt-3"><Situacao /></div>
            <a href={linkWhatsApp('Oi, FireBurguer! Tenho uma dúvida:')} target="_blank" rel="noopener" className="botao mt-6 w-full bg-tinta text-escuro">Perguntar no WhatsApp</a>
          </div>
        </Entra>
      </div>
      <Entra atraso={0.07}>
        <div className="space-y-2">
          {duvidas.map((d, i) => (
            <details key={d.p} name="duvida" open={i === 0} className="duvida rounded-[24px] bg-painel transition-colors duration-200 open:bg-painel2">
              <summary className="flex cursor-pointer items-center justify-between gap-6 px-7 py-5 text-lead font-semibold">
                {d.p}
                <svg viewBox="0 0 24 24" className="mais size-6 shrink-0" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M4 12h16M12 4v16" /></svg>
              </summary>
              <p className="max-w-[60ch] px-7 pb-6">{d.r}</p>
            </details>
          ))}
        </div>
      </Entra>
    </section>
  );
}
