import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Link from 'next/link';
import { CreditCard, Hash, ActivitySquare, Terminal, Skull, FileText, Building2, BookOpen } from 'lucide-react';
import { Toaster } from 'react-hot-toast';
import Providers from './providers';
import { GlobalHotkey } from '@/components/GlobalHotkey';
import { Breadcrumb } from '@/components/Breadcrumb';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'VisaNet Smart Dashboard',
  description: 'Intelligent terminal for VisaNet ISO 8583 Simulator',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className="dark" suppressHydrationWarning>
      <body className={`${inter.className} bg-slate-950 text-slate-300 h-screen flex overflow-hidden selection:bg-blue-500/30`} suppressHydrationWarning>
        <Providers>
          <GlobalHotkey />
          {/* Sidebar */}
          <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col z-20 shadow-2xl">
            <div className="p-6 border-b border-slate-800 flex items-center gap-3">
              <div className="bg-blue-500/20 p-2 rounded-lg border border-blue-500/30">
                <Terminal className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <h1 className="text-sm font-bold tracking-widest text-slate-100">VISANET</h1>
                <p className="text-xs text-blue-400 font-mono">INTELLIGENCE</p>
              </div>
            </div>
            <nav className="flex-1 p-4 space-y-1">
              <Link href="/" className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 rounded-lg transition-colors border border-transparent hover:border-slate-700/50">
                <ActivitySquare className="w-5 h-5" />
                <span className="font-medium text-sm">Dashboard</span>
              </Link>
              <Link href="/cards" className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 rounded-lg transition-colors border border-transparent hover:border-slate-700/50">
                <CreditCard className="w-5 h-5" />
                <span className="font-medium text-sm">Simulador de Cartões</span>
              </Link>
              <Link href="/network-log" className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 rounded-lg transition-colors border border-transparent hover:border-slate-700/50">
                <Terminal className="w-5 h-5" />
                <span className="font-medium text-sm">Monitor de Tráfego</span>
              </Link>
              <Link href="/bins" className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 rounded-lg transition-colors border border-transparent hover:border-slate-700/50">
                <Hash className="w-5 h-5" />
                <span className="font-medium text-sm">Switching (BINs)</span>
              </Link>
              <Link href="/issuers" className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 rounded-lg transition-colors border border-transparent hover:border-slate-700/50">
                <Building2 className="w-5 h-5" />
                <span className="font-medium text-sm">Emissores</span>
              </Link>
              <Link href="/settlements" className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 rounded-lg transition-colors border border-transparent hover:border-slate-700/50">
                <FileText className="w-5 h-5" />
                <span className="font-medium text-sm">Fechamento de Lote</span>
              </Link>
              <Link href="/guide" className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 rounded-lg transition-colors border border-transparent hover:border-slate-700/50">
                <BookOpen className="w-5 h-5" />
                <span className="font-medium text-sm">Guia e Documentação</span>
              </Link>
              <div className="my-2 border-t border-slate-800/50 mx-4" />
              <Link href="/chaos-lab" className="flex items-center gap-3 px-4 py-3 text-amber-500/80 hover:text-amber-400 hover:bg-amber-500/10 rounded-lg transition-colors border border-transparent hover:border-amber-500/20">
                <Skull className="w-5 h-5" />
                <span className="font-medium text-sm">Laboratório de Caos</span>
              </Link>
            </nav>
            <div className="p-4 border-t border-slate-800">
              <div className="flex items-center justify-between text-xs font-mono text-slate-500 mb-2">
                <span>STATUS: ONLINE</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              </div>
              <div className="text-xs font-mono text-slate-600 bg-slate-950 p-2 rounded border border-slate-800 text-center">
                Press <span className="text-slate-300 font-bold">CMD+K</span> to search
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 flex flex-col min-w-0">
            <header className="bg-slate-900/50 backdrop-blur-md border-b border-slate-800/80 h-16 flex items-center justify-between px-8 sticky top-0 z-10">
              <div className="flex items-center">
                {/* Optional Topbar title space if needed, Breadcrumb is usually inside the page */}
                <h2 className="text-sm font-medium text-slate-400 font-mono">/terminal/session-1</h2>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xs text-slate-500 font-mono">v1.3.0-rc</span>
              </div>
            </header>
            <div className="flex-1 p-8 overflow-auto">
              <Breadcrumb />
              {children}
            </div>
          </main>
          
          <Toaster 
            position="bottom-right" 
            toastOptions={{
              className: '!bg-slate-800 !text-slate-200 !border !border-slate-700',
              style: {
                background: '#1e293b',
                color: '#e2e8f0',
                border: '1px solid #334155'
              }
            }} 
          />
        </Providers>
      </body>
    </html>
  );
}
