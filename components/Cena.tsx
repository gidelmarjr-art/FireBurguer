'use client';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { ingredienteIds, recheioAbertura } from '@/lib/dados';
import { empilhar } from '@/lib/pilha';
import { Faiscas } from './Faiscas';

const { camadas, altura } = empilhar(recheioAbertura);

const GIRO = [0, -5, 4, -6, 5, -4, 6]; // balanço de cada camada, em graus
const ABERTO = 0.335; // distância entre camadas com o burger aberto
/** Espaço extra entre cada camada e a de baixo. */
const vaos = camadas.map((c, i) => (i ? ABERTO - (c.base - camadas[i - 1]!.base) : 0));

/* Entrada, em segundos: o burger despenca, bate, solta fogo e estoura em camadas. */
const BATE = 0.46, ESTOURA = 0.74, FIM = 3;
/* Rolagem, em frações da cena: as camadas se fecham de baixo para cima. */
const FECHA = 0.08, PASSO = 0.1, QUEDA = 0.13;

const lim = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = (t: number) => t * t * (3 - 2 * t);
const misto = (a: number, b: number, t: number) => a + (b - a) * t;
const saida = (t: number) => 1 - (1 - t) ** 4;
/** Passa um pouco do ponto e volta. */
const mola = (t: number) => 1 + 2.5 * (t - 1) ** 3 + 1.5 * (t - 1) ** 2;

export function Cena() {
  const raiz = useRef<HTMLElement>(null);
  const calor = useRef(0.25);

  useEffect(() => {
    const secao = raiz.current;
    if (!secao) return;
    const um = <T extends HTMLElement>(s: string) => secao.querySelector<T>(s)!;
    const palco = um('.palco'), pilha = um('.cena-pilha'), esq = um('.esq'), dir = um('.dir'), abertura = um('.abertura'), desfecho = um('.desfecho'), fogo = um<HTMLImageElement>('.cena-fogo');
    const imgs = [...pilha.querySelectorAll('img')];
    const parar = new AbortController();
    const { signal } = parar;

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
        U = celular ? Math.min(L * 0.7, A * 0.4) : Math.min(L * 0.205, A * 0.5);
        tamanhos();
        imgs.forEach((im, i) => {
          const c = camadas[i]!;
          im.style.transform = `translate(${(c.x - c.largura / 2) * U}px,${-c.base * U}px)`;
        });
        pilha.style.transform = `translateY(${-(A - altura * U) / 2}px)`;
        pilha.classList.add('pronta');
      };
      parado();
      addEventListener('resize', parado, { signal });
      return () => parar.abort();
    }

    let mx = 0, my = 0, px = 0, py = 0;
    const pintar = (p: number, t: number, te: number) => {
      const sai = suave(lim(p / 0.2));
      const estouro = 1 - suave(lim((te - ESTOURA + 0.08) / 0.6));
      const cam = Math.max(suave(lim((p - 0.04) / 0.56)), estouro);
      let impacto = 0, extra = 0;
      const pos = camadas.map((c, i) => {
        const r = i ? lim((p - FECHA - (i - 1) * PASSO) / QUEDA) : 1;
        if (i && r >= 1) impacto = Math.max(impacto, Math.sin(Math.PI * lim((p - FECHA - (i - 1) * PASSO - QUEDA) / 0.04)));
        extra += vaos[i]! * (1 - r * r); // cai acelerando, como peso de verdade
        const solta = i ? mola(lim((te - ESTOURA - i * 0.03) / 0.8)) : 1;
        const flutua = i ? Math.sin(t / 900 + i * 1.7) * 0.012 * (1 - sai) * lim(te - 1.6) : 0;
        const balanco = Math.sin(Math.PI * r) * 0.6 + Math.sin(Math.PI * lim((te - ESTOURA) / 0.9));
        return { y: c.base + extra * solta + flutua, giro: GIRO[i]! * balanco, r };
      });
      const chao = misto(base0, base1, cam);
      // a câmera só se aproxima o quanto a tampa permite, sem cortá-la no alto
      const cabe = (A - 84 - chao) / ((pos.at(-1)!.y + camadas.at(-1)!.altura) * U);
      const s = Math.min(misto(escala0, 1, cam) * (1 + suave(lim((p - 0.72) / 0.14)) * 0.04), cabe);
      const q = lim(te / BATE);
      const queda = (1 - q * q) * A * 1.15;
      const batida = Math.sin(Math.PI * lim((te - BATE) / 0.22));
      pilha.style.transform = `translate3d(0,${-(chao + queda)}px,0) rotate(${px * 1.6 - (1 - q) * 9}deg) scale(${s * (1 + batida * 0.06)},${s * (1 - batida * 0.13)})`;

      imgs.forEach((im, i) => {
        const c = camadas[i]!, e = pos[i]!;
        const aperto = e.r >= 1 ? impacto * 0.018 * i : 0;
        // quanto mais alta a camada, mais ela acompanha o cursor: dá volume à pilha
        const x = (c.x + px * 0.022 * (e.y - 0.3) - c.largura / 2) * U;
        const y = -(e.y - aperto + py * 0.012 * e.y) * U;
        im.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${e.giro.toFixed(2)}deg)`;
      });

      // as palavras saem de trás do burger no estouro e se afastam na rolagem
      const w = mola(lim((te - ESTOURA) / 0.75));
      const vem = (celular ? -0.4 : 0.24) * L * (1 - w);
      const fuga = (celular ? 60 : L * 0.3) * sai;
      esq.style.transform = `translate3d(${vem - fuga}px,0,0)`;
      dir.style.transform = `translate3d(${fuga - vem}px,0,0)`;
      esq.style.opacity = dir.style.opacity = String(lim((te - ESTOURA) / 0.14) * (1 - sai));

      const labareda = saida(lim((te - BATE) / 0.4)) * (1 - suave(lim((te - 1.15) / 1.3)));
      fogo.style.visibility = labareda > 0.01 ? 'visible' : 'hidden';
      fogo.style.transform = `translate3d(-50%,${(100 - labareda * 74).toFixed(2)}%,0) scale(1,${(1 + Math.sin(t / 70) * 0.03).toFixed(3)})`;

      const some = 1 - lim(sai * 1.6);
      abertura.style.opacity = String(some);
      abertura.style.visibility = some > 0.01 ? 'visible' : 'hidden';
      abertura.style.transform = `translate3d(0,${24 * sai}px,0)`;
      const fim = lim((p - 0.74) / 0.12);
      desfecho.style.opacity = String(fim);
      desfecho.style.visibility = fim > 0.01 ? 'visible' : 'hidden';
      desfecho.style.transform = `translate3d(0,${36 * (1 - suave(fim))}px,0)`;
      desfecho.classList.toggle('ativo', fim > 0.5);

      calor.current = te > BATE && te < BATE + 0.45 ? 7 : (0.25 + p * 0.6) * (celular ? 0.4 : 1);
    };

    medir();
    addEventListener('resize', medir, { signal });
    void document.fonts.ready.then(medir);
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      addEventListener('pointermove', (e) => { mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1; }, { passive: true, signal });
    }

    const alvo = () => lim((scrollY - topo) / curso);
    let atual = alvo(), antes = performance.now(), id = 0;
    let te = 0, solto = false;
    const quadro = (t: number) => {
      const dt = t - antes;
      const k = 1 - Math.exp(-dt / 85);
      antes = t;
      if (solto && te < FIM) te += Math.min(dt, 34) / 1000; // um engasgo atrasa a entrada, mas não a corta
      atual += (alvo() - atual) * k;
      if (Math.abs(alvo() - atual) < 0.00005) atual = alvo();
      px += (mx - px) * k * 0.6;
      py += (my - py) * k * 0.6;
      pintar(atual, t, te);
      id = requestAnimationFrame(quadro);
    };
    const visao = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(id);
      if (e?.isIntersecting) { antes = performance.now(); atual = alvo(); id = requestAnimationFrame(quadro); }
    });
    visao.observe(secao);

    // a entrada só começa com todas as camadas prontas, para o burger não surgir aos pedaços
    void Promise.race([
      Promise.all([...imgs, fogo].map((im) => im.decode().catch(() => undefined))),
      new Promise((r) => setTimeout(r, 3000)),
    ]).then(() => {
      if (signal.aborted) return;
      if (alvo() > 0.03) te = FIM; // voltou para o meio da página: sem espetáculo
      solto = true;
      pilha.classList.add('pronta');
    });
    return () => { cancelAnimationFrame(id); visao.disconnect(); parar.abort(); };
  }, []);

  return (
    <section ref={raiz} className="cena" id="inicio" aria-labelledby="titulo">
      <noscript><style>{'.cena h1 span{opacity:1}'}</style></noscript>
      <div className="palco">
        <img className="cena-fogo" src="/img/chamas.webp" width={1536} height={1024} alt="" />
        <Faiscas calor={calor} />
        <h1 id="titulo"><span className="esq">Burger</span> <span className="dir">no fogo</span></h1>
        <div className="cena-pilha" role="img" aria-label="Hambúrguer com pão brioche, carne, cheddar, bacon, tomate e alface">
          {camadas.map((c) => <img key={c.id} src={`/img/${c.id}.webp`} alt="" draggable={false} fetchPriority="high" />)}
        </div>
        <div className="abertura">
          <p>A FireBurguer grelha cada carne na hora, em chapa de fogo alto. Peça um favorito da casa ou monte o seu, camada por camada.</p>
          <Link className="botao bg-fogo text-escuro hover:bg-[#ff8a42]" href="/monte">Monte o seu</Link>
        </div>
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
