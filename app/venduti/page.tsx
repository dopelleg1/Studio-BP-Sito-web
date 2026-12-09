'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Building2, Briefcase, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { LogoRound, LogoRectangular } from '@/components/Logo';
import PropertyCard from '@/components/PropertyCard';
import BusinessCard from '@/components/BusinessCard';

export default function VendutiPage() {
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filterType, setFilterType] = useState<'ALL' | 'IMMOBILE' | 'BUSINESS'>('ALL');

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const res = await fetch('/api/listings');
        if (res.ok) {
          const data = await res.json();
          setListings(data);
        }
      } catch (err) {
        console.error('Errore caricamento annunci:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchListings();
  }, []);

  const soldListings = listings.filter(l => l.venduto === true);
  const filteredSold = soldListings.filter(l => {
    if (filterType === 'ALL') return true;
    return l.categoria === filterType;
  });

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      
      {/* Header */}
      <nav className="bg-slate-950 border-b border-slate-800 sticky top-0 z-45 px-4 md:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-3">
            <LogoRound className="w-12 h-12 shadow-md shrink-0" />
            <div className="flex flex-col">
              <LogoRectangular className="h-8 w-auto block text-white" />
            </div>
          </Link>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 px-4 py-2.5 rounded-xl transition-all border border-slate-800"
          >
            <ArrowLeft size={14} />
            <span>Torna al Portale</span>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="bg-gradient-to-b from-slate-950 to-slate-900 border-b border-slate-800 py-16 px-4 md:px-8 text-center">
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-950/60 border border-red-900 text-red-400 text-xs font-black uppercase tracking-widest">
            <CheckCircle2 size={14} />
            Storico Trattative Concluse
          </div>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight uppercase">
            Immobili &amp; Attività <span className="text-red-500">Venduti</span>
          </h1>
          <p className="text-slate-400 text-sm max-w-2xl mx-auto font-medium">
            Portafoglio delle compravendite immobiliari e delle cessioni d&apos;azienda concluse con successo dai consulenti fiduciari di Studio BP Italia.
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto w-full px-4 md:px-8 py-12 flex-1 space-y-8">
        
        {/* Filtri Categoria */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-950 p-3 rounded-2xl border border-slate-800">
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase font-black text-slate-400 px-3">Filtra per Categoria:</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setFilterType('ALL')}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                filterType === 'ALL' ? 'bg-red-600 text-white shadow-lg' : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              Tutti ({soldListings.length})
            </button>
            <button
              onClick={() => setFilterType('IMMOBILE')}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
                filterType === 'IMMOBILE' ? 'bg-red-600 text-white shadow-lg' : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              <Building2 size={13} />
              Immobili ({soldListings.filter(l => l.categoria === 'IMMOBILE').length})
            </button>
            <button
              onClick={() => setFilterType('BUSINESS')}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
                filterType === 'BUSINESS' ? 'bg-red-600 text-white shadow-lg' : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              <Briefcase size={13} />
              Attività / Business ({soldListings.filter(l => l.categoria === 'BUSINESS').length})
            </button>
          </div>
        </div>

        {/* Griglia Risultati */}
        {loading ? (
          <div className="text-center py-20 text-slate-500 font-mono text-xs uppercase tracking-widest">
            Caricamento archivio venduti...
          </div>
        ) : filteredSold.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSold.map((listing) => (
              <div key={listing.id} className="relative">
                {listing.categoria === 'IMMOBILE' ? (
                  <PropertyCard listing={listing} details={listing.propertyDetails || { mq: 0, stanze: 0, bagni: 0, classe_energetica: 'N/D', posto_auto: false, giardino: false }} />
                ) : (
                  <BusinessCard listing={listing} details={listing.businessDetails || { settore_merceologico: 'Generico' }} />
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-slate-950 border border-slate-800 rounded-3xl p-16 text-center space-y-4">
            <div className="w-16 h-16 bg-slate-900 text-slate-600 rounded-2xl flex items-center justify-center mx-auto">
              <ShieldCheck size={32} />
            </div>
            <h3 className="text-lg font-black uppercase tracking-wider text-slate-300">Nessun immobile o attività in archivio venduti</h3>
            <p className="text-slate-500 text-xs max-w-md mx-auto">
              L&apos;editore non ha ancora contrassegnato alcun annuncio come &quot;Venduto&quot; tramite il pannello di controllo backoffice.
            </p>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-800 text-slate-400 py-8 px-4 text-center text-[10px] uppercase font-bold tracking-widest mt-auto">
        <div className="max-w-7xl mx-auto space-y-2">
          <p>© 2026 Studio BP Italia S.r.l. — P. IVA 12899630011 – Numero REA TO-1324537 — Archivio Storico Venduti</p>
          <div className="flex justify-center gap-4 text-slate-500">
            <Link href="/" className="hover:text-white transition-colors">Torna alla Home</Link>
          </div>
        </div>
      </footer>

    </div>
  );
}
