import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    TIPO_ANNUNCIO: ['Appartamento', 'Villa', 'Negozio', 'Ufficio', 'Capannone', 'Ristorazione / Bar'],
    SETTORE_MERCEOLOGICO: ['Ristorazione / Bar', 'Trasporti / Logistica', 'Hotellerie', 'Retail / Commercio'],
    STATO_DEL_BENE: ['Ottimo / Abitabile subito', 'Ristrutturato', 'Da ristrutturare'],
    RISCALDAMENTO_IMPIANTI: ['Autonomo con pompa di calore', 'Centralizzato', 'Autonomo a gas'],
    DISPONIBILITA_SUL_MERCATO: ['Immediata al Rogito', 'Libero', 'Occupato da inquilino']
  });
}
