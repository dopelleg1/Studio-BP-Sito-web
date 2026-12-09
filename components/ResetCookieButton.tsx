'use client';
import React from 'react';

export default function ResetCookieButton() {
  return (
    <button 
      onClick={() => {
        localStorage.removeItem('sbp_gdpr_accepted');
        window.location.reload();
      }}
      className="hover:text-amber-500 transition-colors cursor-pointer uppercase font-bold text-[10px]"
    >
      Consenso Cookie
    </button>
  );
}
