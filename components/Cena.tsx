'use client';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { cena, ingredienteIds, type IngredienteId } from '@/lib/dados';
import { empilhar } from '@/lib/pilha';
import { Faiscas } from './Faiscas';

const RECHEIO = cena.slice(1, -1).map((c) => c.id as IngredienteId);
const { camadas, altura } = empilhar(RECHEIO);

const GIRO = [0, -9, 7, -12, 10, -8, 11]; // inclinação na queda, em graus
const LADO = [0, -0.1, 0.08, -0.14, 0.12, -0.08, 0.05];
const INICIO = 0.11, PASSO = 0.106, QUEDA = 0.062; // frações do scroll da cena
const ABERTO = 0.335; // distância entre camadas na abertura
const FORA = 2.7; // altura de espera, acima da tela

const lim = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = (t: number) => t * t * (3 - 2 * t);
const misto = (a: number, b: number, t: number) => a + (b - a) * t;

/** Abertura: o burger começa aberto no ar e se monta conforme a página rola. */
export function Cena() {
  const raiz = useRef<HTMLElement>(null);
  const calor = useRef(0.25);

  useEffect(() => {
    const secao = raiz.current;
    if (!secao) return;
    const um = (s: string) => secao.querySelector<HTMLElement>(s)!;
    const palco = um('.palco'), pilha = um('.cena-pilha'), esq = um('.esq'), dir = um('.dir'), abertura = um('.abertura'), desfecho = um('.desfecho');
    const notas = [...secao.querySelectorAll<HTMLElement>('.notas > li')];
    const imgs = [...pilha.querySelectorAll('img')];
    const parar = new AbortController();
    const { signal } = parar;

    // a pilha só aparece com todas as camadas prontas, para não surgir aos pedaços
    void Promise.race([
      Promise.all(imgs.map((im) => im.decode().catch(() => undefined))),
      new Promise((r) => setTimeout(r, 4000)),
    ]).then(() => pilha.classList.add('pronta'));

    let L = 0, A = 0, U = 0, escala0 = 1, base0 = 0, base1 = 0, celular = false, topo = 0, curso = 1;
    const tamanhos = () => imgs.forEach((im, i) => {
      const c = camadas[i]!;
      im.style.width = `${c.largura * U}px`;
      im.style.height = `${c.altura * U}px`;
    });
    const medir = () => {
      L = secao.clientWidth;
      A = palco.clientHeight;
      celular = L <= 900;
      const pe = A <= 640 ? 96 : 190;
      U = celular ? Math.min(L * 0.8, A * 0.46) : Math.min(A * 0.62, L * 0.37);
      const aberta = (ABERTO * (camadas.length - 1) + 0.5) * U;
      const espaco = celular ? A - 84 - L * 0.16 - 20 - pe : A - 74 - A * 0.05;
      // no computador a pilha precisa caber entre as duas palavras do título
      escala0 = Math.min(espaco / aberta, celular ? 1 : (L * 0.25) / (U * 1.17));
      base0 = celular ? pe : A * 0.035;
      base1 = celular ? A * 0.5 - (altura * U) / 2 + 40 : (A - altura * U) / 2 - 8;
      tamanhos();
      topo = secao.getBoundingClientRect().top + scrollY;
      curso = secao.offsetHeight - A;
    };

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const parado = () => {
        medir();
        U = celular ? Math.min(L * 0.6, innerHeight * 0.36) : Math.min(L * 0.205, innerHeight * 0.5);
        tamanhos();
        imgs.forEach((im, i) => {
          const c = camadas[i]!;
          im.style.transform = `translate(${(c.x - c.largura / 2) * U}px,${-c.base * U}px)`;
        });
        pilha.style.transform = `translateY(${-innerHeight * 0.28}px)`;
      };
      parado();
      addEventListener('resize', parado, { signal });
      return () => parar.abort();
    }

    const mostrar = (el: HTMLElement, o: number, y: number) => {
      el.style.opacity = String(o);
      el.style.visibility = o > 0.01 ? 'visible' : 'hidden';
      el.style.transform = `translate3d(0,${y}px,0)`;
    };

    let mx = 0, my = 0, px = 0, py = 0;
    const pintar = (p: number, t: number) => {
      const sai = suave(lim(p / 0.09));
      const cam = suave(lim((p - 0.015) / 0.13));
      const s = misto(escala0, 1, cam) * (1 + suave(lim((p - 0.86) / 0.1)) * 0.04);
      pilha.style.transform = `translate3d(0,${-misto(base0, base1, cam)}px,0) scale(${s}) rotate(${px * 1.6}deg)`;

      let impacto = 0;
      const estado = camadas.map((c, i) => {
        const ini = INICIO + i * PASSO;
        const q = i ? lim((p - ini) / QUEDA) : 1;
        const solto = 1 - q * q; // cai acelerando, como peso de verdade
        const aberto = i * ABERTO - c.base;
        const flutua = i ? Math.sin(t / 900 + i * 1.7) * 0.012 * (1 - sai) : 0;
        const alto = i ? (q > 0 ? FORA * solto : misto(aberto, FORA, suave(lim(p / 0.11)))) : aberto * (1 - cam);
        if (i && q >= 1) impacto = Math.max(impacto, Math.sin(Math.PI * lim((p - ini - QUEDA) / 0.022)));
        return { y: c.base + alto + flutua, solto: i ? solto * lim(sai * 1.2) : 0 };
      });
      imgs.forEach((im, i) => {
        const c = camadas[i]!, e = estado[i]!;
        const aperto = e.solto === 0 && sai === 1 ? impacto * 0.018 * i : 0;
        // quanto mais alta a camada, mais ela acompanha o cursor: dá volume à pilha
        const x = (c.x + LADO[i]! * e.solto + px * 0.022 * (e.y - 0.3) - c.largura / 2) * U;
        const y = -(e.y - aperto + py * 0.012 * e.y) * U;
        im.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${(GIRO[i]! * e.solto).toFixed(2)}deg)`;
      });

      const fuga = celular ? 60 : L * 0.3;
      esq.style.transform = `translate3d(${-fuga * sai}px,0,0)`;
      dir.style.transform = `translate3d(${fuga * sai}px,0,0)`;
      esq.style.opacity = dir.style.opacity = String(1 - sai);
      mostrar(abertura, 1 - lim(sai * 1.6), 24 * sai);

      notas.forEach((n, i) => {
        const a = INICIO + i * PASSO + (i ? 0.018 : -0.01), b = INICIO + (i + 1) * PASSO + 0.004;
        const entra = lim((p - a) / 0.026), sair = lim((p - b) / 0.016);
        mostrar(n, entra * (1 - sair), 36 * (1 - suave(entra)) - 28 * suave(sair));
      });
      const fim = lim((p - 0.885) / 0.05);
      mostrar(desfecho, fim, 36 * (1 - suave(fim)));
      desfecho.classList.toggle('ativo', fim > 0.5);
      calor.current = (0.25 + p * 0.6) * (celular ? 0.4 : 1);
    };

    medir();
    addEventListener('resize', medir, { signal });
    void document.fonts.ready.then(medir);
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      addEventListener('pointermove', (e) => { mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1; }, { passive: true, signal });
    }

    const alvo = () => lim((scrollY - topo) / curso);
    let atual = alvo(), antes = performance.now(), id = 0;
    const quadro = (t: number) => {
      const k = 1 - Math.exp(-(t - antes) / 85);
      antes = t;
      atual += (alvo() - atual) * k;
      if (Math.abs(alvo() - atual) < 0.00005) atual = alvo();
      px += (mx - px) * k * 0.6;
      py += (my - py) * k * 0.6;
      pintar(atual, t);
      id = requestAnimationFrame(quadro);
    };
    const visao = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(id);
      if (e?.isIntersecting) { antes = performance.now(); atual = alvo(); id = requestAnimationFrame(quadro); }
    });
    visao.observe(secao);
    return () => { cancelAnimationFrame(id); visao.disconnect(); parar.abort(); };
  }, []);

  return (
    <section ref={raiz} className="cena" id="inicio" aria-labelledby="titulo">
      <div className="palco">
        <Faiscas calor={calor} />
        <h1 id="titulo"><span className="esq">Burger</span> <span className="dir">no fogo</span></h1>
        <div className="cena-pilha" role="img" aria-label="Hambúrguer com pão brioche, carne, cheddar, bacon, tomate e alface">
          {camadas.map((c) => <img key={c.id} src={`/img/${c.id}.webp`} alt="" draggable={false} fetchPriority="high" />)}
        </div>
        <div className="abertura">
          <p>A FireBurguer grelha cada carne na hora, em chapa de fogo alto. Peça um favorito da casa ou monte o seu, camada por camada.</p>
          <Link className="botao bg-fogo text-escuro hover:bg-[#ff8a42]" href="/monte">Monte o seu</Link>
        </div>
        <ol className="notas">
          {cena.map((c) => <li key={c.id}><h2>{c.nome}</h2><p>{c.texto}</p></li>)}
        </ol>
        <div className="desfecho">
          <h2>Agora é a sua vez</h2>
          <div>
            <p>{ingredienteIds.length} ingredientes, a ordem que você quiser e o preço somando na tela.</p>
            <Link className="botao mt-6 bg-fogo text-escuro hover:bg-[#ff8a42] max-md:mt-3.5 max-md:w-full" href="/monte">Monte o seu</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
