'use client';
import { useEffect, useRef, type RefObject } from 'react';

const CORES = ['#FFB25C', '#FF6B14', '#E8420C'] as const;
interface Faisca { x: number; y: number; v: number; f: number; r: number; t: number; d: number; c: string }

/** Faíscas subindo da chapa. `calor` (0 a 1) define quantas. Só roda com o canvas na tela. */
export function Faiscas({ calor }: { calor: RefObject<number> }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let L = 0, A = 0, vivas: Faisca[] = [], antes = 0, sobra = 0, quadroId = 0;

    const tamanho = new ResizeObserver(() => {
      const d = Math.min(devicePixelRatio || 1, 2);
      L = canvas.clientWidth; A = canvas.clientHeight;
      canvas.width = L * d; canvas.height = A * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    });
    tamanho.observe(canvas);

    const quadro = (t: number) => {
      const dt = Math.min(0.05, (t - antes) / 1000);
      antes = t;
      sobra += dt * (3 + calor.current * 60);
      for (; sobra > 1; sobra--) {
        if (vivas.length < 160) {
          vivas.push({
            x: L * (0.1 + Math.random() * 0.8), y: A + 6, v: 70 + Math.random() * 190, f: Math.random() * 6.3,
            r: 0.7 + Math.random() * 1.7, t: 0, d: 2 + Math.random() * 2.6, c: CORES[Math.floor(Math.random() * 3)] ?? CORES[0],
          });
        }
      }
      ctx.clearRect(0, 0, L, A);
      vivas = vivas.filter((p) => (p.t += dt) < p.d && p.y > -8);
      for (const p of vivas) {
        p.y -= p.v * dt;
        p.x += Math.sin(p.t * 3 + p.f) * 26 * dt;
        ctx.globalAlpha = (1 - p.t / p.d) * 0.9;
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.r, p.r * 1.9, Math.sin(p.t * 3 + p.f) * 0.4, 0, 6.3);
        ctx.fill();
      }
      quadroId = requestAnimationFrame(quadro);
    };
    const visao = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(quadroId);
      if (e?.isIntersecting) { antes = performance.now(); quadroId = requestAnimationFrame(quadro); }
    });
    visao.observe(canvas);
    return () => { cancelAnimationFrame(quadroId); visao.disconnect(); tamanho.disconnect(); };
  }, [calor]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />;
}
