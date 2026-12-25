import type { Metadata, Viewport } from 'next';
import { Big_Shoulders, Hanken_Grotesk } from 'next/font/google';
import type { ReactNode } from 'react';
import { Movimento } from '@/components/Movimento';
import './globals.css';

const titulo = Big_Shoulders({ subsets: ['latin'], weight: '900', variable: '--fonte-titulo', adjustFontFallback: false });
const corpo = Hanken_Grotesk({ subsets: ['latin'], weight: ['400', '600'], variable: '--fonte-corpo' });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: { default: 'FireBurguer | Burger feito no fogo, montado do seu jeito', template: '%s | FireBurguer' },
  description:
    'Hamburgueria com carne na chapa em fogo alto. Conheça os favoritos da casa ou monte o seu burger camada por camada e peça pelo WhatsApp.',
  openGraph: { type: 'website', locale: 'pt_BR', siteName: 'FireBurguer', images: [{ url: '/img/compartilhar.jpg', width: 1200, height: 630 }] },
  icons: { icon: '/img/icone-pao-brioche.webp' },
};
export const viewport: Viewport = { themeColor: '#0E0A08' };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${titulo.variable} ${corpo.variable}`} data-scroll-behavior="smooth">
      <body>
        <a href="#conteudo" className="fixed top-3 left-3 z-60 -translate-y-24 rounded-full bg-fogo px-5 py-3 text-escuro focus:translate-y-0">
          Pular para o conteúdo
        </a>
        <Movimento>{children}</Movimento>
      </body>
    </html>
  );
}
