'use client';

import React from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="it">
      <body className="bg-slate-900 text-white font-sans min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-950 border border-slate-800 rounded-3xl p-8 text-center space-y-6 shadow-2xl">
          <h2 className="text-xl font-black uppercase tracking-tight text-white">Errore Critico del Sistema</h2>
          <p className="text-slate-400 text-xs font-medium">
            {error?.message || "Si è verificato un errore critico nell'applicazione Studio BP Italia."}
          </p>
          <button
            onClick={() => reset()}
            className="w-full py-3 bg-amber-400 hover:bg-amber-500 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg"
          >
            Ricarica Applicazione
          </button>
        </div>
      </body>
    </html>
  );
}
