'use client';

import React from 'react';
import Link from 'next/link';
import { RefreshCw, Home, ShieldAlert } from 'lucide-react';
import { LogoRound, LogoRectangular } from '@/components/Logo';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      <nav className="bg-slate-950 border-b border-slate-800 sticky top-0 z-45 px-4 md:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-3">
            <LogoRound className="w-12 h-12 shadow-md shrink-0" />
            <div className="flex flex-col">
              <LogoRectangular className="h-8 w-auto block text-white" />
            </div>
          </Link>
        </div>
      </nav>

      <main className="flex-1 flex items-center justify-center px-4 py-20">
        <div className="max-w-md w-full bg-slate-950 border border-slate-800 rounded-3xl p-8 text-center space-y-6 shadow-2xl">
          <div className="w-20 h-20 bg-red-950/40 border border-red-900/60 text-red-500 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
            <ShieldAlert size={36} />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-black uppercase tracking-tight text-white">Si è verificato un errore</h1>
            <p className="text-slate-400 text-xs font-medium">
              {error?.message || "Errore imprevisto nel caricamento della pagina o della risorsa richiesta."}
            </p>
          </div>
          <div className="pt-2 flex flex-col gap-3">
            <button
              onClick={() => reset()}
              className="w-full py-3 bg-amber-400 hover:bg-amber-500 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg"
            >
              <RefreshCw size={16} />
              <span>Riprova</span>
            </button>
            <Link
              href="/"
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 font-bold rounded-xl text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Home size={16} />
              <span>Torna alla Homepage</span>
            </Link>
          </div>
        </div>
      </main>

      <footer className="bg-slate-950 border-t border-slate-800 text-slate-400 py-6 px-4 text-center text-[10px] uppercase font-bold tracking-widest">
        <p>© 2026 Studio BP Italia S.r.l. — P. IVA 12899630011 – Numero REA TO-1324537</p>
      </footer>
    </div>
  );
}
