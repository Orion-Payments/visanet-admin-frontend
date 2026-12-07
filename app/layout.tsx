import './globals.css';
import type { Metadata } from 'next';
import { Roboto, Roboto_Mono } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import Providers from './providers';
import { GlobalHotkey } from '@/components/GlobalHotkey';
import { Breadcrumb } from '@/components/Breadcrumb';
import { MaterialRegistry } from '@/components/MaterialRegistry';
import { NavDrawer } from '@/components/NavDrawer';

const roboto = Roboto({ subsets: ['latin'], weight: ['400', '500', '700', '900'], variable: '--font-roboto' });
const robotoMono = Roboto_Mono({ subsets: ['latin'], variable: '--font-roboto-mono' });

export const metadata: Metadata = {
  title: 'VisaNet Console',
  description: 'Console de administração do simulador VisaNet (ISO 8583) da OrionPay',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={`${roboto.variable} ${robotoMono.variable}`} suppressHydrationWarning>
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=block"
        />
      </head>
      <body className="h-screen flex overflow-hidden bg-surface text-on-surface font-sans" suppressHydrationWarning>
        <Providers>
          <MaterialRegistry />
          <GlobalHotkey />

          {/* Navigation drawer */}
          <aside className="w-72 shrink-0 bg-surface-container-low border-r border-outline-variant/60 flex flex-col z-20">
            <div className="visa-stripe h-1 w-full" />
            <div className="px-6 pt-5 pb-4 flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-primary flex items-center justify-center shadow-sm">
                <md-icon className="filled" style={{ color: 'var(--app-gold)', fontSize: 26 }}>contactless</md-icon>
              </div>
              <div className="leading-tight">
                <p className="text-[22px] font-black italic tracking-tight text-primary">VISA<span className="text-secondary">NET</span></p>
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-on-surface-variant">Simulador · OrionPay</p>
              </div>
            </div>

            <NavDrawer />

            <div className="m-3 rounded-2xl bg-surface-container-lowest border border-outline-variant/60 p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-medium text-on-surface">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-50" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-success" />
                  </span>
                  Rede online
                </span>
                <span className="font-mono text-on-surface-variant">ISO 8583</span>
              </div>
              <p className="mt-3 text-xs text-on-surface-variant">
                Busca rápida: <kbd className="rounded-md border border-outline-variant bg-surface-container-low px-1.5 py-0.5 font-mono text-[11px] text-on-surface">Ctrl K</kbd>
              </p>
            </div>
          </aside>

          {/* Conteúdo */}
          <main className="flex-1 flex flex-col min-w-0">
            <header className="h-16 shrink-0 flex items-center justify-between px-8 bg-surface-container-lowest/90 backdrop-blur border-b border-outline-variant/60 sticky top-0 z-10">
              <div className="flex items-center gap-2 text-sm text-on-surface-variant">
                <md-icon style={{ fontSize: 20 }}>lan</md-icon>
                <span className="font-medium text-on-surface">Gateway VisaNet</span>
                <span className="text-outline">·</span>
                <span className="font-mono text-xs">porta 8889</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-tertiary-container px-3 py-1 text-xs font-medium text-on-tertiary-container">
                  <md-icon style={{ fontSize: 16 }}>science</md-icon>
                  Ambiente simulado
                </span>
                <span className="font-mono text-xs text-on-surface-variant">v1.3.0</span>
              </div>
            </header>
            <div className="flex-1 overflow-auto p-8">
              <Breadcrumb />
              {children}
            </div>
          </main>

          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: 'var(--md-sys-color-inverse-surface)',
                color: 'var(--md-sys-color-inverse-on-surface)',
                borderRadius: '8px',
                fontSize: '14px',
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
