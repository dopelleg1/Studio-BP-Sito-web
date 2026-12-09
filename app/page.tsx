'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Building2, Briefcase, ShieldCheck, Search, ArrowRight, Lock, CheckCircle2 } from 'lucide-react';
import { LogoRound, LogoRectangular } from '@/components/Logo';

export default function Home() {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | 'IMMOBILE' | 'BUSINESS'>('ALL');

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      {/* Top Bar */}
      <nav className="bg-slate-950 border-b border-slate-800 sticky top-0 z-45 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-3">
            <LogoRound className="w-12 h-12 shadow-md shrink-0" />
            <div className="flex flex-col">
              <LogoRectangular className="h-8 w-auto block text-white" />
            </div>
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/venduti"
            className="flex items-center gap-1.5 text-xs font-bold text-red-400 hover:text-red-300 bg-red-950/40 hover:bg-red-950/60 px-4 py-2.5 rounded-xl transition-all border border-red-900/50"
          >
            <CheckCircle2 size={14} />
            <span>Archivio Venduti</span>
          </Link>
          <Link
            href="/backoffice"
            className="flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 px-4 py-2.5 rounded-xl transition-all border border-slate-800"
          >
            <Lock size={14} />
            <span>Area Editore</span>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="bg-gradient-to-b from-slate-950 to-slate-900 border-b border-slate-800 py-20 px-4 md:px-8 text-center space-y-6">
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-950/60 border border-amber-900 text-amber-400 text-xs font-black uppercase tracking-widest">
            <ShieldCheck size={14} />
            Consulenza Fiduciaria e Intermediazione d&apos;Eccellenza
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tight uppercase text-white">
            Studio BP <span className="text-amber-400">Italia</span>
          </h1>
          <p className="text-slate-400 text-sm md:text-base max-w-2xl mx-auto font-medium">
            Portale ufficiale per la gestione e l&apos;intermediazione di immobili residenziali di pregio (B2C) e cessioni d&apos;azienda commerciali (B2B).
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto w-full px-4 md:px-8 py-12 flex-1 space-y-12">
        <div className="bg-slate-950 border border-slate-800 rounded-3xl p-8 text-center space-y-6">
          <h2 className="text-2xl font-black uppercase tracking-tight text-white">Esplora il Portafoglio</h2>
          <p className="text-slate-400 text-xs max-w-lg mx-auto">
            Accedi all&apos;area riservata per gestire annunci, sincronizzare i dati con Getrix, configurare le tassonomie o visualizzare l&apos;archivio delle trattative concluse.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              href="/backoffice"
              className="px-6 py-3.5 bg-amber-400 hover:bg-amber-500 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider transition-all shadow-lg flex items-center gap-2"
            >
              <span>Accedi al Backoffice Editore</span>
              <ArrowRight size={16} />
            </Link>
            <Link
              href="/venduti"
              className="px-6 py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-all border border-slate-800 flex items-center gap-2"
            >
              <CheckCircle2 size={16} className="text-red-500" />
              <span>Visualizza Immobili &amp; Attività Venduti</span>
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-800 text-slate-400 py-8 px-4 text-center text-[10px] uppercase font-bold tracking-widest mt-auto">
        <div className="max-w-7xl mx-auto space-y-2">
          <p>© 2026 Studio BP Italia S.r.l. — P. IVA 12899630011 – Numero REA TO-1324537</p>
          <div className="flex justify-center gap-4 text-slate-500">
            <Link href="/backoffice" className="hover:text-white transition-colors">Area Riservata</Link>
            <Link href="/venduti" className="hover:text-white transition-colors">Archivio Venduti</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
