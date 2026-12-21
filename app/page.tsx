'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { 
  Building2, 
  Briefcase, 
  Users, 
  Mail, 
  Phone, 
  MapPin, 
  ArrowRight, 
  CheckCircle2, 
  Database, 
  Download, 
  Sparkles, 
  Info,
  X,
  Menu,
  FileCode,
  Sliders,
  TrendingUp,
  Heart,
  ChevronRight,
  ShieldCheck,
  Check,
  Send,
  Globe,
  Smartphone,
  FileText,
  Coins,
  Scale,
  Home,
  Layers
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import SearchWidget from '@/components/SearchWidget';
import PropertyCard from '@/components/PropertyCard';
import BusinessCard from '@/components/BusinessCard';
import { LogoRound, LogoRectangular } from '@/components/Logo';
import GdprBanner from '@/components/GdprBanner';

// Tipi definiti coerenti con lo schema Prisma
type TipoContratto = 'VENDITA' | 'AFFITTO' | 'VENDUTO';
type CategoriaListing = 'IMMOBILE' | 'BUSINESS';
type LeadStatus = 'NEW' | 'IN_PROGRESS' | 'CONTACTED' | 'CLOSED' | 'CANCELLED';

interface PropertyDetails {
  mq: number;
  stanze: number;
  bagni: number;
  classe_energetica: string;
  piano?: string;
  posto_auto: boolean;
  giardino: boolean;
}

interface BusinessDetails {
  settore_merceologico: string;
  fatturato_annuo?: number;
  canone_mura?: number;
  utile_netto?: number;
  numero_dipendenti?: number;
}

interface Listing {
  id: number;
  titolo: string;
  descrizione: string;
  prezzo: number;
  indirizzo: string;
  tipo_contratto: TipoContratto;
  categoria: CategoriaListing;
  immagini: string[];
  propertyDetails?: PropertyDetails;
  businessDetails?: BusinessDetails;
  data_creazione: string;
  in_evidenza?: boolean;
  
  // Campi Getrix
  riferimento?: string;
  getrix_id?: string;
  comune?: string;
  zona?: string;
  tipologia?: string;
  
  // Campi aggiuntivi per gestione backoffice
  stima_riservata?: number;
  proprietario_nome?: string;
  proprietario_telefono?: string;
  provvigione?: string;
  tassazione?: string;
  stato_immobile?: string;
  anno_costruzione?: string;
  riscaldamento?: string;
  disponibilita?: string;
  spese_condominiali?: string;
  pubblica_indirizzo?: boolean;
  trattativa_riservata?: boolean;
  asta?: boolean;
  latitudine?: string | null;
  longitudine?: string | null;
  zoom?: number;
  archiviato?: boolean;
  data_archiviazione?: string;
  zero_provvigioni?: boolean;
  tassazione_agevolata?: boolean;
}

interface Lead {
  id: number;
  nome: string;
  email: string;
  telefono?: string;
  messaggio: string;
  id_listing_associato?: number;
  status: LeadStatus;
  data_creazione: string;
  metodo_contatto?: string;
}

// Data seed iniziale eccellente per la demo
const INITIAL_LISTINGS: Listing[] = [
  {
    id: 101,
    titolo: 'Attico Vista Duomo',
    descrizione: 'Prestigioso attico situato nel cuore di Milano con vista panoramica sul Duomo, interamente ristrutturato con materiali di pregio e domotica di ultima generazione.',
    prezzo: 1250000,
    indirizzo: 'Via Manzoni 12, Milano',
    tipo_contratto: 'VENDITA',
    categoria: 'IMMOBILE',
    immagini: ['https://picsum.photos/seed/duomo/800/500'],
    data_creazione: '2026-06-10T14:30:00Z',
    propertyDetails: {
      mq: 180,
      stanze: 5,
      bagni: 3,
      classe_energetica: 'A+',
      piano: '4° con ascensore',
      posto_auto: true,
      giardino: false
    }
  },
  {
    id: 102,
    titolo: 'Bar Storico "Caffè Centrale"',
    descrizione: 'Cessione ramo d\'azienda di uno storico locale nel centro nevralgico di Roma. Elevato passaggio pedonale, arredi storici d\'epoca ed eccellente avviamento commerciale.',
    prezzo: 185000, 
    indirizzo: 'Corso Umberto I, Roma',
    tipo_contratto: 'VENDITA',
    categoria: 'BUSINESS',
    immagini: ['https://picsum.photos/seed/cafe/800/500'],
    data_creazione: '2026-06-12T09:15:00Z',
    businessDetails: {
      settore_merceologico: 'Ristorazione / Bar',
      fatturato_annuo: 450000,
      canone_mura: 3500,
      utile_netto: 85000,
      numero_dipendenti: 4
    }
  },
  {
    id: 103,
    titolo: 'Villa Unifamiliare Girasole',
    descrizione: 'Splendida villa circondata dall\'ampio verde privato con piscina, porticato esterno e ampie vetrate ad elevato risparmio energetico. Ideale per famiglie esigenti.',
    prezzo: 680000,
    indirizzo: 'Via dei Girasoli 44, Forte dei Marmi',
    tipo_contratto: 'VENDITA',
    categoria: 'IMMOBILE',
    immagini: ['https://picsum.photos/seed/villa/800/500'],
    data_creazione: '2026-06-13T11:00:00Z',
    propertyDetails: {
      mq: 250,
      stanze: 7,
      bagni: 4,
      classe_energetica: 'A4',
      piano: 'Terra e Primo',
      posto_auto: true,
      giardino: true
    }
  },
  {
    id: 104,
    titolo: 'Capannone Logistico di Testa',
    descrizione: 'Hub di logistica industriale situato a ridosso dell\'imbocco autostradale. Altezza utile interna 10 metri, 4 baie di carico e scarico e ampi uffici di rappresentanza integrati.',
    prezzo: 12000, // Canone locazione mensile
    indirizzo: 'Zona Industriale Nord, Bologna',
    tipo_contratto: 'AFFITTO',
    categoria: 'BUSINESS',
    immagini: ['https://picsum.photos/seed/industrial/800/500'],
    data_creazione: '2026-06-14T08:20:00Z',
    businessDetails: {
      settore_merceologico: 'Trasporti / Logistica',
      fatturato_annuo: 1800000,
      canone_mura: 12000,
      utile_netto: 320000,
      numero_dipendenti: 12
    }
  },
  {
    id: 105,
    titolo: 'Bilocale Design Brera',
    descrizione: 'Elegante bilocale arredato da architetto in una delle vie più iconiche di Brera. Finiture in parquet massello, impianto clima autonomo e balcone vivibile.',
    prezzo: 450000,
    indirizzo: 'Via Solferino 18, Milano',
    tipo_contratto: 'VENDITA',
    categoria: 'IMMOBILE',
    immagini: ['https://picsum.photos/seed/brera/800/500'],
    data_creazione: '2026-06-15T10:00:00Z',
    propertyDetails: {
      mq: 70,
      stanze: 2,
      bagni: 1,
      classe_energetica: 'B',
      piano: '2° con ascensore',
      posto_auto: false,
      giardino: false
    }
  },
  {
    id: 106,
    titolo: 'Albergo Boutique Riviera',
    descrizione: 'Splendida combinazione alberghiera di 18 camere fronte mare con ristorante, dehor e solarium attrezzato. Perfetto investimento turistico-ricettivo con ottima rendita storica.',
    prezzo: 1400000,
    indirizzo: 'Lungomare Adriatico 12, Rimini',
    tipo_contratto: 'VENDITA',
    categoria: 'BUSINESS',
    immagini: ['https://picsum.photos/seed/hotel/800/500'],
    data_creazione: '2026-06-16T15:20:00Z',
    businessDetails: {
      settore_merceologico: 'Hotellerie',
      fatturato_annuo: 890000,
      canone_mura: 0, // Mura incluse
      utile_netto: 195000,
      numero_dipendenti: 8
    }
  }
];

const INITIAL_LEADS: Lead[] = [
  {
    id: 1,
    nome: 'Alessandro Moretti',
    email: 'a.moretti@valoremail.it',
    telefono: '+39 333 456789',
    messaggio: 'Sarei interessato ad effettuare un sopralluogo per l\'Attico Vista Duomo di Milano. Gradito contatto telefonico nel pomeriggio.',
    id_listing_associato: 101,
    status: 'NEW',
    data_creazione: '2026-06-16T16:45:00Z'
  },
  {
    id: 2,
    nome: 'Investimenti Capital S.r.l.',
    email: 'acquisizioni@capital.it',
    telefono: '+39 06 9876543',
    messaggio: 'Richiediamo bilancio degli ultimi 3 anni e book descrittivo completo dell\'avviamento commerciale del Caffè Centrale di Roma.',
    id_listing_associato: 102,
    status: 'CONTACTED',
    data_creazione: '2026-06-17T11:15:00Z'
  }
];


// --- Ricerca per indirizzo / quartiere / città ---
// Normalizza per il confronto: minuscole, accenti rimossi, punteggiatura ignorata.
const normalizeSearchText = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

// Cerca ogni parola della query (AND) in indirizzo + zona + comune.
// Es.: "lingotto torino", "passo buole", "centro savona".
const matchesAddressQuery = (
  listing: { indirizzo?: string; zona?: string; comune?: string },
  query: string
): boolean => {
  const tokens = normalizeSearchText(query).split(' ').filter(Boolean);
  if (tokens.length === 0) return true;
  const haystack = normalizeSearchText(
    [listing.indirizzo, listing.zona, listing.comune].filter(Boolean).join(' ')
  );
  return tokens.every(token => haystack.includes(token));
};

type AddressSuggestion = {
  type: 'Città' | 'Quartiere' | 'Via';
  label: string;
  detail: string;
  value: string;
  count: number;
};

export default function Homepage() {
  // Database simulati locali per supportare l'interazione senza database esterni
  const [listings, setListings] = useState<Listing[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  
  // Filtri ricercati correntemente tramite il SearchWidget o il Menu
  const [currentFilters, setCurrentFilters] = useState<{
    category: 'IMMOBILE' | 'BUSINESS' | 'VENDUTI';
    tipologiaOrSettore: string;
    localiOrFatturato: string;
    budget: string;
  } | null>(null);

  // Categoria attiva correntemente selezionata nel widget (permette di allineare gli annunci in evidenza)
  const [activeCategory, setActiveCategory] = useState<'IMMOBILE' | 'BUSINESS'>('IMMOBILE');

  // Stato Modale Lead
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [isSubmitLeadSuccess, setIsSubmitLeadSuccess] = useState(false);
  const [leadContactMethod, setLeadContactMethod] = useState<'EMAIL' | 'WHATSAPP'>('EMAIL');
  const [newLeadForm, setNewLeadForm] = useState({
    nome: '',
    email: '',
    telefono: '',
    messaggio: '',
  });

  // Stato Visualizzazione Database / Console SQL finta per dimostrare l'unione dei due mondi
  const [showSqlViewer, setShowSqlViewer] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Stati per i filtri aggiuntivi e ricerca libera sotto i risultati
  const [subAddressQuery, setSubAddressQuery] = useState('');
  const [addressSuggestionsOpen, setAddressSuggestionsOpen] = useState(false);
  const [addressHighlight, setAddressHighlight] = useState(-1);
  const addressInputRef = useRef<HTMLInputElement>(null);
  const [subSearchQuery, setSubSearchQuery] = useState('');
  const [subContractType, setSubContractType] = useState('Tutti');
  const [subLocali, setSubLocali] = useState('Tutti');
  const [subMaxPrice, setSubMaxPrice] = useState('Tutti');
  const [subSector, setSubSector] = useState('Tutti');

  // Reset dei filtri secondari al variare dei filtri principali
  useEffect(() => {
    setSubSearchQuery('');
    setSubContractType('Tutti');
    setSubLocali('Tutti');
    setSubMaxPrice('Tutti');
    setSubSector('Tutti');
    setSubAddressQuery('');
    setAddressSuggestionsOpen(false);
    setAddressHighlight(-1);
  }, [currentFilters]);

  // Feed Notifiche toast
  const [notification, setNotification] = useState<string | null>(null);

  // Caricamento asincrono sicuro da API (MySQL) o localStorage come fallback offline-first
  useEffect(() => {
    const loadData = async () => {
      let loadedListings: Listing[] = [];
      let loadedLeads: Lead[] = [];

      try {
        const resListings = await fetch('/api/listings');
        if (resListings.ok) {
          loadedListings = await resListings.json();
          setListings(loadedListings);
          localStorage.setItem('sbp_listings_home', JSON.stringify(loadedListings));
        } else {
          throw new Error('Database listings offline');
        }
      } catch (err) {
        console.warn("Utilizzo localStorage per listings (fallback):", err);
        const storedListings = localStorage.getItem('sbp_listings_home');
        if (storedListings) {
          try {
            loadedListings = JSON.parse(storedListings);
            setListings(loadedListings);
          } catch {
            setListings(INITIAL_LISTINGS);
          }
        } else {
          setListings(INITIAL_LISTINGS);
          localStorage.setItem('sbp_listings_home', JSON.stringify(INITIAL_LISTINGS));
        }
      }

      try {
        const resLeads = await fetch('/api/leads');
        if (resLeads.ok) {
          loadedLeads = await resLeads.json();
          setLeads(loadedLeads);
          localStorage.setItem('sbp_leads_home', JSON.stringify(loadedLeads));
        } else {
          throw new Error('Database leads offline');
        }
      } catch (err) {
        console.warn("Utilizzo localStorage per leads (fallback):", err);
        const storedLeads = localStorage.getItem('sbp_leads_home');
        if (storedLeads) {
          try {
            loadedLeads = JSON.parse(storedLeads);
            setLeads(loadedLeads);
          } catch {
            setLeads(INITIAL_LEADS);
          }
        } else {
          setLeads(INITIAL_LEADS);
          localStorage.setItem('sbp_leads_home', JSON.stringify(INITIAL_LEADS));
        }
      }
    };

    loadData();
  }, []);

  // Rileva filtri passati da parametri URL per navigazione esterna o click diretti
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const filterParam = params.get('filter');
      if (filterParam === 'immobili') {
        const timer = setTimeout(() => {
          setCurrentFilters({
            category: 'IMMOBILE',
            tipologiaOrSettore: 'Tutti',
            localiOrFatturato: 'Tutti',
            budget: 'Qualsiasi'
          });
          setActiveCategory('IMMOBILE');
          setTimeout(() => {
            const element = document.getElementById('search-results-section');
            if (element) {
              element.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }, 200);
        }, 100);
        return () => clearTimeout(timer);
      } else if (filterParam === 'attivita') {
        const timer = setTimeout(() => {
          setCurrentFilters({
            category: 'BUSINESS',
            tipologiaOrSettore: 'Tutti',
            localiOrFatturato: 'Qualsiasi',
            budget: 'Qualsiasi'
          });
          setActiveCategory('BUSINESS');
          setTimeout(() => {
            const element = document.getElementById('search-results-section');
            if (element) {
              element.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }, 200);
        }, 100);
        return () => clearTimeout(timer);
      } else if (filterParam === 'venduti') {
        const timer = setTimeout(() => {
          setCurrentFilters({
            category: 'VENDUTI',
            tipologiaOrSettore: 'Tutti',
            localiOrFatturato: 'Tutti',
            budget: 'Qualsiasi'
          });
          setTimeout(() => {
            const element = document.getElementById('search-results-section');
            if (element) {
              element.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }, 200);
        }, 100);
        return () => clearTimeout(timer);
      }
    }
  }, []);

  const saveState = (updatedListings: Listing[], updatedLeads: Lead[]) => {
    localStorage.setItem('sbp_listings_home', JSON.stringify(updatedListings));
    localStorage.setItem('sbp_leads_home', JSON.stringify(updatedLeads));
  };

  const showToast = (message: string) => {
    setNotification(message);
    setTimeout(() => {
      setNotification(null);
    }, 4500);
  };

  // Callback del SearchWidget
  const handleSearchSubmit = (filters: {
    category: 'IMMOBILE' | 'BUSINESS';
    tipologiaOrSettore: string;
    localiOrFatturato: string;
    budget: string;
  }) => {
    setCurrentFilters(filters);
    setActiveCategory(filters.category);
    showToast(`Dati filtrati con successo: Categoria: ${filters.category} • Filtri applicati.`);
    
    // Auto-scroll fino alla sezione featured o della ricerca
    const element = document.getElementById('search-results-section');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Invio Lead reale su MySQL Prisma
  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeadForm.nome || !newLeadForm.email || !newLeadForm.telefono) {
      alert('Per favore, compila tutti i campi obbligatori (Nome, Email e Telefono).');
      return;
    }

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: newLeadForm.nome,
          email: newLeadForm.email,
          telefono: newLeadForm.telefono,
          messaggio: newLeadForm.messaggio || `Richiesta di informazioni per l'annuncio #${selectedListing?.id}`,
          id_listing_associato: selectedListing?.id,
          status: 'NEW',
          metodo_contatto: leadContactMethod
        })
      });

      if (!response.ok) {
        throw new Error("Impossibile salvare il lead su database remoto");
      }

      const savedLead: Lead = await response.json();
      const updatedLeads = [savedLead, ...leads];
      setLeads(updatedLeads);
      saveState(listings, updatedLeads);

      // Se il metodo scelto è WHATSAPP, apriamo WhatsApp con il messaggio precompilato strutturato
      if (leadContactMethod === 'WHATSAPP' && selectedListing) {
        const isImmobile = selectedListing.categoria === 'IMMOBILE';
        const formattedPrezzo = selectedListing.prezzo.toLocaleString('it-IT');

        const textMsg = `Salve Studio BP, sono *${newLeadForm.nome.trim()}* (Email: ${newLeadForm.email.trim()}${newLeadForm.telefono ? `, Tel: ${newLeadForm.telefono.trim()}` : ''}).
Desidero ricevere informazioni per l'annuncio:
👉 *${selectedListing.titolo}* (Rif: ${selectedListing.riferimento || 'N/D'} - ID: #${selectedListing.id})
${isImmobile 
  ? `Valore: € ${formattedPrezzo} - Zona: ${selectedListing.zona || 'N/D'}, ${selectedListing.comune || 'N/D'}` 
  : `Valore: € ${formattedPrezzo} - Settore: ${selectedListing.businessDetails?.settore_merceologico || 'N/D'}`}

Messaggio: ${newLeadForm.messaggio.trim() || 'Desidero essere ricontattato per questo annuncio.'}`;

        const waUrl = `https://wa.me/393792319582?text=${encodeURIComponent(textMsg)}`;
        window.open(waUrl, '_blank');
      }

      setIsSubmitLeadSuccess(true);
      showToast(leadContactMethod === 'WHATSAPP' 
        ? `Richiesta salvata nel DB e chat WhatsApp aperta!`
        : `Lead #${savedLead.id} salvato con successo nel database MySQL di Studio BP!`);
    } catch (err: any) {
      console.error(err);
      
      // Fallback in locale offline in caso di disconnessione
      const nextId = leads.length > 0 ? Math.max(...leads.map(l => l.id)) + 1 : 1;
      const fallbackLead: Lead = {
        id: nextId,
        nome: newLeadForm.nome,
        email: newLeadForm.email,
        telefono: newLeadForm.telefono || undefined,
        messaggio: newLeadForm.messaggio || `Richiesta di informazioni per l'annuncio #${selectedListing?.id}`,
        id_listing_associato: selectedListing?.id,
        status: 'NEW',
        metodo_contatto: leadContactMethod,
        data_creazione: new Date().toISOString()
      };

      const updatedLeads = [fallbackLead, ...leads];
      setLeads(updatedLeads);
      saveState(listings, updatedLeads);

      // Se il metodo scelto è WHATSAPP, apriamo comunque WhatsApp
      if (leadContactMethod === 'WHATSAPP' && selectedListing) {
        const isImmobile = selectedListing.categoria === 'IMMOBILE';
        const formattedPrezzo = selectedListing.prezzo.toLocaleString('it-IT');

        const textMsg = `Salve Studio BP, sono *${newLeadForm.nome.trim()}* (Email: ${newLeadForm.email.trim()}${newLeadForm.telefono ? `, Tel: ${newLeadForm.telefono.trim()}` : ''}).
Desidero ricevere informazioni per l'annuncio:
👉 *${selectedListing.titolo}* (Rif: ${selectedListing.riferimento || 'N/D'} - ID: #${selectedListing.id})
${isImmobile 
  ? `Valore: € ${formattedPrezzo} - Zona: ${selectedListing.zona || 'N/D'}, ${selectedListing.comune || 'N/D'}` 
  : `Valore: € ${formattedPrezzo} - Settore: ${selectedListing.businessDetails?.settore_merceologico || 'N/D'}`}

Messaggio: ${newLeadForm.messaggio.trim() || 'Desidero essere ricontattato per questo annuncio.'}`;

        const waUrl = `https://wa.me/393792319582?text=${encodeURIComponent(textMsg)}`;
        window.open(waUrl, '_blank');
      }

      setIsSubmitLeadSuccess(true);
      showToast(`Richiesta salvata localmente offline (MySQL in attesa di connessione).`);
    }

    setTimeout(() => {
      setIsSubmitLeadSuccess(false);
      setNewLeadForm({ nome: '', email: '', telefono: '', messaggio: '' });
      setLeadContactMethod('EMAIL');
      setSelectedListing(null);
    }, 2800);
  };

  // Funzione di ripristino per simulare di nuovo
  const handleResetFilters = () => {
    setSubAddressQuery('');
    setAddressSuggestionsOpen(false);
    setAddressHighlight(-1);
    setCurrentFilters(null);
    showToast('Filtri di ricerca rimossi. Visualizzazione tutti gli annunci.');
  };

  // Logica avanzata di filtraggio combinato per gli annunci
  const filteredListings = listings.filter(l => {
    if (!currentFilters) return l.tipo_contratto !== 'VENDUTO';

    // Sezione dedicata VENDUTI (mostra Immobili e Attività contrassegnati VENDUTO dall'editore)
    if (currentFilters.category === 'VENDUTI') {
      if (l.tipo_contratto !== 'VENDUTO') return false;

      if (subContractType !== 'Tutti' && l.categoria !== subContractType) {
        return false;
      }

      if (!matchesAddressQuery(l, subAddressQuery)) return false;

      if (subSearchQuery.trim() !== '') {
        const q = subSearchQuery.toLowerCase().trim();
        const matchText = l.titolo.toLowerCase().includes(q) || 
                          l.descrizione.toLowerCase().includes(q) || 
                          (l.riferimento && l.riferimento.toLowerCase().includes(q)) ||
                          (l.businessDetails?.settore_merceologico && l.businessDetails.settore_merceologico.toLowerCase().includes(q));
        if (!matchText) return false;
      }

      if (subMaxPrice !== 'Tutti') {
        const maxP = parseInt(subMaxPrice, 10);
        if (l.prezzo > maxP) return false;
      }

      return true;
    }

    // Escludi gli annunci VENDUTO dalle ricerche normali (Immobili / Attività in vendita)
    if (l.tipo_contratto === 'VENDUTO') return false;

    // Filtro per categoria macro (Immobile o Business)
    if (l.categoria !== currentFilters.category) return false;

    // Filtro per Tipologia o Settore
    if (currentFilters.tipologiaOrSettore !== 'Tutti') {
      if (currentFilters.category === 'IMMOBILE') {
        if (currentFilters.tipologiaOrSettore.toLowerCase() === 'asta') {
          if (!l.asta) return false;
        } else {
          const titleMatch = l.titolo.toLowerCase().includes(currentFilters.tipologiaOrSettore.toLowerCase()) ||
                             l.descrizione.toLowerCase().includes(currentFilters.tipologiaOrSettore.toLowerCase()) ||
                             (l.tipologia && l.tipologia.toLowerCase() === currentFilters.tipologiaOrSettore.toLowerCase());
          if (!titleMatch) return false;
        }
      } else {
        // Business
        if (l.businessDetails?.settore_merceologico !== currentFilters.tipologiaOrSettore) return false;
      }
    }

    // Filtro per Locali (Immobili) o Fatturato (Business)
    if (currentFilters.category === 'IMMOBILE' && currentFilters.localiOrFatturato !== 'Tutti') {
      const stanzeTarget = parseInt(currentFilters.localiOrFatturato);
      if (l.propertyDetails && l.propertyDetails.stanze < stanzeTarget) return false;
    } else if (currentFilters.category === 'BUSINESS' && currentFilters.localiOrFatturato !== 'Qualsiasi') {
      const fatturatoVal = l.businessDetails?.fatturato_annuo || 0;
      if (currentFilters.localiOrFatturato === 'Fino a €150k' && fatturatoVal > 150000) return false;
      if (currentFilters.localiOrFatturato === '€150k - €500k' && (fatturatoVal < 150000 || fatturatoVal > 500000)) return false;
      if (currentFilters.localiOrFatturato === 'Oltre €500k' && fatturatoVal < 500000) return false;
    }

    // Filtro per Budget
    if (currentFilters.category === 'IMMOBILE' && currentFilters.budget !== 'Qualsiasi') {
      if (currentFilters.budget === 'Fino a €250.000' && l.prezzo > 250000) return false;
      if (currentFilters.budget === 'Fino a €500.000' && l.prezzo > 500000) return false;
      if (currentFilters.budget === 'Fino a €1.000.000' && l.prezzo > 1000000) return false;
      if (currentFilters.budget === 'Oltre €1.000.000' && l.prezzo <= 1000000) return false;
    } else if (currentFilters.category === 'BUSINESS' && currentFilters.budget !== 'Qualsiasi') {
      if (currentFilters.budget === 'Fino a €5.000/mese' && l.prezzo > 5000) return false;
      if (currentFilters.budget === 'Fino a €25.000/mese' && l.prezzo > 25000) return false;
      if (currentFilters.budget === 'A Cessione' && l.prezzo < 50000) return false;
    }

    // --- NUOVI FILTRI INLINE AGGIUNTIVI (LIVE SUB-FILTERS) ---
    
    // 1. Indirizzo / Quartiere / Città (cerca a parole in indirizzo, zona, comune)
    if (!matchesAddressQuery(l, subAddressQuery)) return false;

    // 2. Ricerca Libera per Testo (Cerca in titolo, descrizione, riferimento, settore)
    if (subSearchQuery.trim() !== '') {
      const q = subSearchQuery.toLowerCase().trim();
      const matchText = l.titolo.toLowerCase().includes(q) || 
                        l.descrizione.toLowerCase().includes(q) || 
                        (l.riferimento && l.riferimento.toLowerCase().includes(q)) ||
                        (l.businessDetails?.settore_merceologico && l.businessDetails.settore_merceologico.toLowerCase().includes(q));
      if (!matchText) return false;
    }

    // 2. Tipo Contratto (VENDITA / AFFITTO)
    if (subContractType !== 'Tutti') {
      if (l.tipo_contratto !== subContractType) return false;
    }

    // 3. Locali (Solo per Immobili)
    if (currentFilters.category === 'IMMOBILE' && subLocali !== 'Tutti') {
      if (subLocali === '4+') {
        if (!l.propertyDetails || l.propertyDetails.stanze < 4) return false;
      } else {
        const nrLocali = parseInt(subLocali, 10);
        if (!l.propertyDetails || l.propertyDetails.stanze !== nrLocali) return false;
      }
    }

    // 4. Prezzo Massimo (Budget aggiuntivo)
    if (subMaxPrice !== 'Tutti') {
      const maxP = parseInt(subMaxPrice, 10);
      if (l.prezzo > maxP) return false;
    }

    // 5. Settore Merceologico (Solo per Business)
    if (currentFilters.category === 'BUSINESS' && subSector !== 'Tutti') {
      if (l.businessDetails?.settore_merceologico !== subSector) return false;
    }

    return true;
  });

  // Ordina i risultati filtrati per mostrare gli annunci in evidenza all'inizio
  const sortedFilteredListings = [...filteredListings].sort((a, b) => {
    const aEv = a.in_evidenza ? 1 : 0;
    const bEv = b.in_evidenza ? 1 : 0;
    return bEv - aEv;
  });

  // Calcola i settori merceologici unici presenti per il filtro dropdown delle attività
  const uniqueSectors = Array.from(new Set(
    listings
      .filter(l => l.categoria === 'BUSINESS' && l.businessDetails?.settore_merceologico)
      .map(l => l.businessDetails!.settore_merceologico)
  )).filter(Boolean) as string[];

  // Suggerimenti per il campo Indirizzo / Quartiere / Città, derivati dagli annunci caricati
  const addressSuggestions = useMemo<AddressSuggestion[]>(() => {
    const query = normalizeSearchText(subAddressQuery);
    if (!currentFilters || query.length < 2) return [];
    const tokens = query.split(' ').filter(Boolean);
    const pool = listings.filter(l =>
      currentFilters.category === 'VENDUTI'
        ? l.tipo_contratto === 'VENDUTO'
        : l.categoria === currentFilters.category && l.tipo_contratto !== 'VENDUTO'
    );
    const found = new Map<string, AddressSuggestion>();
    const add = (type: AddressSuggestion['type'], label: string, comune: string) => {
      const cleanLabel = label.trim();
      if (!cleanLabel) return;
      const key = `${type}|${normalizeSearchText(cleanLabel)}|${normalizeSearchText(comune)}`;
      const existing = found.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        found.set(key, {
          type,
          label: cleanLabel,
          detail: type === 'Città' ? '' : comune,
          value: type === 'Città' || !comune ? cleanLabel : `${cleanLabel} ${comune}`,
          count: 1,
        });
      }
    };
    pool.forEach(l => {
      const comune = (l.comune || '').trim();
      if (comune) add('Città', comune, comune);
      (l.zona || '').split(',').forEach(part => add('Quartiere', part, comune));
      const via = (l.indirizzo || '').split(',')[0];
      if (via) add('Via', via, comune);
    });
    const typeOrder: Record<AddressSuggestion['type'], number> = { 'Città': 0, 'Quartiere': 1, 'Via': 2 };
    return Array.from(found.values())
      .filter(sg => {
        const haystack = normalizeSearchText(`${sg.label} ${sg.detail}`);
        return tokens.every(token => haystack.includes(token));
      })
      .sort((a, b) => typeOrder[a.type] - typeOrder[b.type] || b.count - a.count || a.label.localeCompare(b.label))
      .slice(0, 8);
  }, [listings, currentFilters, subAddressQuery]);

  const applyAddressSuggestion = (suggestion: AddressSuggestion) => {
    setSubAddressQuery(suggestion.value);
    setAddressSuggestionsOpen(false);
    setAddressHighlight(-1);
    addressInputRef.current?.focus();
  };

  // Lista degli annunci in evidenza per la categoria attiva (con fallback sui primi annunci della stessa categoria se < 3, escludendo VENDUTO)
  const featuredFilteredListings = listings.filter(l => l.in_evidenza && l.categoria === activeCategory && l.tipo_contratto !== 'VENDUTO');
  const defaultFeaturedListings = [
    ...featuredFilteredListings,
    ...listings.filter(l => !l.in_evidenza && l.categoria === activeCategory && l.tipo_contratto !== 'VENDUTO')
  ].slice(0, 3);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-900">
      
      {/* Top Info Bar */}
      <div className="bg-slate-950 text-slate-400 text-[10px] sm:text-xs font-semibold py-2.5 px-4 md:px-8 border-b border-slate-900 flex flex-col md:flex-row justify-between items-center gap-2 select-none">
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <span className="flex items-center gap-1.5">
            <MapPin size={11} className="text-amber-500 shrink-0" />
            <span>Via Finalmarina, 23, 10126 Torino TO</span>
          </span>
          <span className="hidden md:inline text-slate-800">|</span>
          <span className="flex items-center gap-1.5">
            <Globe size={11} className="text-amber-500 shrink-0" />
            <a href="https://www.studiobpitalia.it" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
              www.studiobpitalia.it
            </a>
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <Phone size={11} className="text-amber-500 shrink-0" />
            <a href="tel:+390116673087" className="hover:text-white transition-colors">+39 011 6673087</a>
          </span>
          <span className="text-slate-800">|</span>
          <span className="flex items-center gap-1.5">
            <Smartphone size={11} className="text-amber-500 shrink-0" />
            <a href="tel:+393792319582" className="hover:text-white transition-colors">+39 379 231 9582</a>
          </span>
        </div>
      </div>
      
      {/* Toast Notifiche */}
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: -40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-4 right-4 z-50 px-5 py-3 md:px-6 md:py-4 rounded-2xl shadow-xl bg-slate-900 text-amber-300 border border-amber-500/20 text-xs md:text-sm font-semibold max-w-sm flex items-center gap-3.5"
          >
            <div className="w-2 h-2 bg-amber-500 rounded-full animate-ping shrink-0" />
            <div className="flex-1">{notification}</div>
            <button onClick={() => setNotification(null)} className="text-slate-400 hover:text-white transition-colors">
              <X size={15} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigazione Superiore */}
      <nav className="bg-white border-b border-slate-100 sticky top-0 z-40 shadow-xs px-4 md:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <LogoRound className="w-12 h-12 shadow-md shrink-0" />
          <div className="flex flex-col">
            <LogoRectangular className="h-8 w-auto block text-slate-950" />
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-8 text-xs font-semibold uppercase tracking-wider text-slate-500">
          <a href="#hero-section" className="hover:text-slate-900 transition-colors">Scegli Percorso</a>
          <button 
            onClick={() => {
              setCurrentFilters({
                category: 'IMMOBILE',
                tipologiaOrSettore: 'Tutti',
                localiOrFatturato: 'Tutti',
                budget: 'Qualsiasi'
              });
              setActiveCategory('IMMOBILE');
              setTimeout(() => {
                const element = document.getElementById('search-results-section');
                if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }, 50);
            }}
            className="hover:text-slate-900 transition-colors uppercase font-semibold text-xs text-slate-550 hover:underline hover:decoration-amber-500 hover:underline-offset-4 cursor-pointer"
          >
            Immobili
          </button>
          <button 
            onClick={() => {
              setCurrentFilters({
                category: 'BUSINESS',
                tipologiaOrSettore: 'Tutti',
                localiOrFatturato: 'Qualsiasi',
                budget: 'Qualsiasi'
              });
              setActiveCategory('BUSINESS');
              setTimeout(() => {
                const element = document.getElementById('search-results-section');
                if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }, 50);
            }}
            className="hover:text-slate-900 transition-colors uppercase font-semibold text-xs text-slate-550 hover:underline hover:decoration-amber-500 hover:underline-offset-4 cursor-pointer"
          >
            Attività in vendita
          </button>
          <button 
            onClick={() => {
              setCurrentFilters({
                category: 'VENDUTI',
                tipologiaOrSettore: 'Tutti',
                localiOrFatturato: 'Tutti',
                budget: 'Qualsiasi'
              });
              setTimeout(() => {
                const element = document.getElementById('search-results-section');
                if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }, 50);
            }}
            className="hover:text-red-600 transition-colors uppercase font-semibold text-xs text-slate-550 hover:underline hover:decoration-red-600 hover:underline-offset-4 cursor-pointer"
          >
            Venduti
          </button>
          <Link 
            href="/social"
            className="hover:text-slate-900 transition-colors uppercase font-semibold text-xs text-slate-550 hover:underline hover:decoration-amber-500 hover:underline-offset-4 cursor-pointer"
          >
            Studio BP Social
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/backoffice"
            className="hidden sm:flex items-center gap-1.5 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-amber-400 hover:text-white font-black uppercase text-[10px] tracking-wider px-3.5 py-2 rounded-xl transition-all shadow-md cursor-pointer shrink-0"
          >
            <ShieldCheck size={13} className="text-amber-400" />
            <span>Area Editore</span>
          </Link>

          {/* Hamburger Menu Toggle su Mobile */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2.5 rounded-xl bg-slate-50 border border-slate-150 text-slate-700 hover:bg-slate-100 active:scale-95 transition-all cursor-pointer"
            title="Menu di Navigazione"
          >
            {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden bg-slate-950 border-b border-slate-850 shadow-2xl relative z-30 overflow-hidden"
          >
            <div className="px-5 py-6 flex flex-col gap-4 text-left">
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setCurrentFilters({
                    category: 'IMMOBILE',
                    tipologiaOrSettore: 'Tutti',
                    localiOrFatturato: 'Tutti',
                    budget: 'Qualsiasi'
                  });
                  setActiveCategory('IMMOBILE');
                  setTimeout(() => {
                    const element = document.getElementById('search-results-section');
                    if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }, 150);
                }}
                className="w-full text-left py-3 px-4 rounded-xl bg-slate-900/40 hover:bg-slate-900 border border-slate-850 text-slate-100 hover:text-amber-400 font-black uppercase text-xs tracking-wider transition-all flex items-center justify-between cursor-pointer"
              >
                <span>Immobili</span>
                <ChevronRight size={14} className="text-slate-500" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setCurrentFilters({
                    category: 'BUSINESS',
                    tipologiaOrSettore: 'Tutti',
                    localiOrFatturato: 'Qualsiasi',
                    budget: 'Qualsiasi'
                  });
                  setActiveCategory('BUSINESS');
                  setTimeout(() => {
                    const element = document.getElementById('search-results-section');
                    if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }, 150);
                }}
                className="w-full text-left py-3 px-4 rounded-xl bg-slate-900/40 hover:bg-slate-900 border border-slate-850 text-slate-100 hover:text-amber-400 font-black uppercase text-xs tracking-wider transition-all flex items-center justify-between cursor-pointer"
              >
                <span>Attività in vendita</span>
                <ChevronRight size={14} className="text-slate-500" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setCurrentFilters({
                    category: 'VENDUTI',
                    tipologiaOrSettore: 'Tutti',
                    localiOrFatturato: 'Tutti',
                    budget: 'Qualsiasi'
                  });
                  setTimeout(() => {
                    const element = document.getElementById('search-results-section');
                    if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }, 150);
                }}
                className="w-full text-left py-3 px-4 rounded-xl bg-red-950/30 hover:bg-red-950/60 border border-red-900/50 text-red-400 hover:text-red-300 font-black uppercase text-xs tracking-wider transition-all flex items-center justify-between cursor-pointer"
              >
                <span>Venduti</span>
                <ChevronRight size={14} className="text-red-500" />
              </button>

              <Link
                href="/social"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full text-left py-3 px-4 rounded-xl bg-slate-900/40 hover:bg-slate-900 border border-slate-850 text-slate-100 hover:text-amber-400 font-black uppercase text-xs tracking-wider transition-all flex items-center justify-between cursor-pointer block"
              >
                <span>Studio BP Social</span>
                <ChevronRight size={14} className="text-slate-500" />
              </Link>

              <div className="border-t border-slate-900 pt-4 mt-2">
                <Link
                  href="/backoffice"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full py-3 px-4 bg-amber-400 hover:bg-amber-500 text-slate-950 rounded-xl font-black uppercase text-xs tracking-widest transition-all flex items-center justify-center gap-2 text-center"
                >
                  <ShieldCheck size={14} className="text-slate-950" />
                  <span>Area Editore</span>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>



      {/* 1. HERO SECTION SPLIT-SCREEN (CRO OPTIMIZED) */}
      <section id="hero-section" className="relative grid grid-cols-1 lg:grid-cols-2 min-h-[640px] border-b border-slate-200">
        
        {/* LATO SINISTRO: IMMOBILIARE (B2C) - SAGE GREEN / AZZURRO ACQUA */}
        <div className="relative overflow-hidden flex flex-col justify-between p-8 md:p-14 lg:p-20 bg-[#e3d6b8] hover:bg-[#d5c7a9]/80 transition-colors duration-500 group border-b lg:border-b-0 lg:border-r border-slate-200">
          
          {/* Sfondo Astratto */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/20 rounded-full blur-3xl -z-10 group-hover:scale-110 transition-transform duration-700" />
          
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 bg-white/60 text-slate-800 border border-white/80 px-3.5 py-1.5 rounded-full text-[11px] font-extrabold uppercase tracking-widest shadow-xs">
              <Building2 size={13} className="text-slate-700" />
              <span>Divisione Residenziale B2C</span>
            </div>
 
            <h1 className="text-4xl md:text-5xl font-black text-slate-900 leading-tight tracking-tight">
              Trova o valorizza <br />
              <span className="text-slate-850 relative inline">
                la tua dimora ideale.
                <span className="absolute left-0 bottom-1 w-full h-1.5 bg-white -z-10" />
              </span>
            </h1>
 
            <p className="text-slate-600 text-xs font-semibold leading-relaxed max-w-md">
              Dall&apos;attico contemporaneo alla villa colonica di charme: assistiamo i privati nella compravendita e locazione immobiliare di prestigio, garantendo analisi estimative trasparenti e tutele legali certificate.
            </p>
 
            <ul className="space-y-2 pt-3 text-slate-800 text-[11px] md:text-xs font-medium">
              <li className="flex items-center gap-2">
                <Check size={14} className="text-slate-900 shrink-0" />
                <span>Rete esclusiva di immobili off-market</span>
              </li>
              <li className="flex items-center gap-2">
                <Check size={14} className="text-slate-900 shrink-0" />
                <span>Immobili nel mercato libero ed immobili all&apos;asta</span>
              </li>
              <li className="flex items-center gap-2">
                <Check size={14} className="text-slate-900 shrink-0" />
                <span>Consulenza integrata per mutui e detrazioni</span>
              </li>
              <li className="flex items-center gap-2">
                <Check size={14} className="text-slate-900 shrink-0" />
                <span>Valorizzazione professionale (Home Staging inclusa)</span>
              </li>
            </ul>
          </div>
 
          <div className="pt-10 flex flex-wrap gap-4">
            <button
              onClick={() => {
                setCurrentFilters({
                  category: 'IMMOBILE',
                  tipologiaOrSettore: 'Tutti',
                  localiOrFatturato: 'Tutti',
                  budget: 'Qualsiasi'
                });
                const element = document.getElementById('search-results-section');
                if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="bg-slate-900 hover:bg-slate-950 text-white font-extrabold text-xs uppercase tracking-wider px-6 py-4 rounded-xl flex items-center gap-2.5 shadow-md shadow-slate-900/15 transition-all hover:scale-102"
            >
              <span>Esplora Immobili</span>
              <ArrowRight size={14} />
            </button>
            
            <a
              href="#featured-section"
              className="bg-white/80 hover:bg-white border border-slate-300 hover:border-slate-500 text-slate-800 font-bold text-xs uppercase tracking-wider px-6 py-4 rounded-xl transition-all flex items-center justify-center"
            >
              Vedi i 3 in Evidenza
            </a>
          </div>
 
        </div>
 
        {/* LATO DESTRO: BUSINESS / ATTIVITÀ (B2B) - DEEP NAVY / SABBIA */}
        <div className="relative overflow-hidden flex flex-col justify-between p-8 md:p-14 lg:p-20 bg-slate-900 text-white hover:bg-slate-950 transition-colors duration-500 group">
          
          {/* Sfondo Astratto */}
          <div className="absolute bottom-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl -z-10 group-hover:scale-110 transition-transform duration-700" />
 
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 bg-amber-500/10 text-amber-400 border border-amber-500/25 px-3.5 py-1.5 rounded-full text-[11px] font-extrabold uppercase tracking-widest shadow-xs">
              <Briefcase size={13} />
              <span>Divisione Commerciale B2B</span>
            </div>
 
            <h1 className="text-4xl md:text-5xl font-black text-white leading-tight tracking-tight">
              Cedi o rileva <br />
              <span className="text-amber-400 relative inline">
                attività d&apos;eccellenza.
                <span className="absolute left-0 bottom-1 w-full h-1.5 bg-amber-500/10 -z-10" />
              </span>
            </h1>
 
            <p className="text-slate-300 text-xs font-semibold leading-relaxed max-w-md">
              Il punto di riferimento per imprenditori e investitori. Gestiamo con riservatezza assoluta la cessione e il rilevamento di rami aziendali, bar, alberghi, settori logistici e laboratori artigianali.
            </p>
 
            <ul className="space-y-2 pt-3 text-slate-300 text-[11px] md:text-xs font-medium">
              <li className="flex items-center gap-2">
                <Check size={14} className="text-amber-400 shrink-0" />
                <span>Analisi finanziaria e audit del fatturato</span>
              </li>
              <li className="flex items-center gap-2">
                <Check size={14} className="text-amber-400 shrink-0" />
                <span>Accordi di riservatezza (NDA) a tutela delle parti</span>
              </li>
              <li className="flex items-center gap-2">
                <Check size={14} className="text-amber-400 shrink-0" />
                <span>Oltre 25 anni di portafoglio clienti investitori</span>
              </li>
            </ul>
          </div>
 
          <div className="pt-10 flex flex-wrap gap-4">
            <button
              onClick={() => {
                setCurrentFilters({
                  category: 'BUSINESS',
                  tipologiaOrSettore: 'Tutti',
                  localiOrFatturato: 'Qualsiasi',
                  budget: 'Qualsiasi'
                });
                const element = document.getElementById('search-results-section');
                if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider px-6 py-4 rounded-xl flex items-center gap-2.5 shadow-md shadow-amber-500/10 transition-all hover:scale-102"
            >
              <span>Vedi Opportunità B2B</span>
              <ArrowRight size={14} />
            </button>
            <button
              onClick={() => {
                setShowSqlViewer(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="bg-[#e3d6b8] hover:bg-[#d5c7a9] text-slate-950 font-black text-xs uppercase tracking-wider px-6 py-4 rounded-xl transition-all hover:scale-102 shadow-md shadow-[#e3d6b8]/10 border border-transparent"
            >
              Visualizza Data Schema
            </button>
          </div>
 
        </div>
 
      </section>

      {/* 2. COMPONENTE INTERATTIVO SEARCH WIDGET CORRELATO AL FLUSSO */}
      <section className="relative px-4 pb-12">
        <div className="max-w-7xl mx-auto">
          <SearchWidget 
            activeTab={activeCategory} 
            onChangeTab={setActiveCategory} 
            onSearch={handleSearchSubmit} 
          />
        </div>
      </section>

      {/* 3. FEATURED LISTINGS GRID (3 CARD STATISTICHE) */}
      <section id="featured-section" className="px-4 py-16 bg-white border-t border-b border-slate-100">
        <div className="max-w-7xl mx-auto">
          
          <div className="text-center space-y-2 mb-12">
            <p className="text-xs font-extrabold uppercase tracking-widest text-emerald-800">Selezionati per voi</p>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">Annunci in Evidenza</h2>
            <div className="w-12 h-1 bg-amber-500 mx-auto rounded-full mt-2" />
            <p className="text-slate-500 text-xs font-semibold max-w-lg mx-auto">
              Scorri le ultime proposte accreditate dai nostri broker. Clicca su &quot;Invia Richiesta Informazioni&quot; per simulare l&apos;inserimento di un lead nel database.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {defaultFeaturedListings.map((listing) => {
              const isB2C = listing.categoria === 'IMMOBILE';
              return (
                <div key={listing.id} className="h-full">
                  {isB2C ? (
                    <PropertyCard 
                      listing={listing} 
                      details={listing.propertyDetails!} 
                      onSelect={(id) => {
                        const found = listings.find(l => l.id === id);
                        if (found) setSelectedListing(found);
                      }}
                    />
                  ) : (
                    <BusinessCard 
                      listing={listing} 
                      details={listing.businessDetails!} 
                      onSelect={(id) => {
                        const found = listings.find(l => l.id === id);
                        if (found) setSelectedListing(found);
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* 3.1 B2B CORPORATE ADVISORY SERVICES HUB (Only visible when activeCategory === 'BUSINESS') */}
      <AnimatePresence>
        {activeCategory === 'BUSINESS' && (
          <motion.section 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.4, ease: 'easeInOut' }}
            className="overflow-hidden bg-slate-900 border-t border-b border-slate-850 text-white"
          >
            <div className="max-w-7xl mx-auto px-4 py-16 md:py-20">
              
              <div className="text-center space-y-3 mb-12 md:mb-16">
                <p className="text-[10px] md:text-xs font-black tracking-widest uppercase text-amber-400">Servizi Fiduciari B2B</p>
                <h2 className="text-2xl md:text-4xl font-black tracking-tight text-white">
                  Soluzioni Professionali Cessioni Aziendali
                </h2>
                <div className="w-16 h-1 bg-amber-500 mx-auto rounded-full mt-3" />
                <p className="text-slate-400 text-xs md:text-sm font-semibold max-w-2xl mx-auto leading-relaxed mt-2">
                  Studio BP Italia non si limita alla semplice intermediazione. Affianchiamo imprenditori e investitori con un ecosistema consulenziale integrato per garantire il successo, la riservatezza e la massima resa di ogni transazione societaria.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                
                {/* 1. Consulenza Aziendale E Commerciale */}
                <div className="p-6 md:p-8 bg-slate-950/45 border border-slate-800 rounded-2xl space-y-4 hover:border-amber-500/40 hover:bg-slate-950/80 transition-all duration-300 group text-left flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="w-11 h-11 bg-amber-500/10 text-amber-400 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300 shadow-sm border border-amber-500/20">
                      <Briefcase size={20} />
                    </div>
                    <h3 className="text-base font-black text-white group-hover:text-amber-400 transition-colors duration-200">Consulenza Aziendale &amp; Commerciale</h3>
                    <p className="text-[11px] md:text-xs text-slate-400 leading-relaxed font-semibold">
                      Dalla cessione strategica all&apos;avviamento di nuove attività commerciali. Mettiamo a tua completa disposizione un network d&apos;elite composto da commercialisti, consulenti del lavoro, notai ed avvocati qualificati per strutturare l&apos;operazione in totale sicurezza.
                    </p>
                  </div>
                  <div className="pt-2 text-[10px] font-black uppercase text-amber-500 tracking-wider flex items-center gap-1 group-hover:gap-2 transition-all">
                    <span>Avvia Pratica</span>
                    <ChevronRight size={10} />
                  </div>
                </div>

                {/* 2. Valutazione Aziende - Studio BP */}
                <div className="p-6 md:p-8 bg-slate-950/45 border border-slate-800 rounded-2xl space-y-4 hover:border-amber-500/40 hover:bg-slate-950/80 transition-all duration-300 group text-left flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="w-11 h-11 bg-amber-500/10 text-amber-400 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300 shadow-sm border border-amber-500/20">
                      <TrendingUp size={20} />
                    </div>
                    <h3 className="text-base font-black text-white group-hover:text-amber-400 transition-colors duration-200">Valutazione d&apos;Impresa Correlata</h3>
                    <p className="text-[11px] md:text-xs text-slate-400 leading-relaxed font-semibold">
                      Analizziamo flussi di cassa, asset patrimoniali e metriche econometriche del settore in cui operi. Il nostro processo analitico certifica il reale valore di mercato aziendale, valorizzando il goodwill e le potenzialità future per spuntare il prezzo ottimale.
                    </p>
                  </div>
                  <div className="pt-2 text-[10px] font-black uppercase text-amber-500 tracking-wider flex items-center gap-1 group-hover:gap-2 transition-all">
                    <span>Richiedi Stima</span>
                    <ChevronRight size={10} />
                  </div>
                </div>

                {/* 3. Servizi Finanziari */}
                <div className="p-6 md:p-8 bg-slate-950/45 border border-slate-800 rounded-2xl space-y-4 hover:border-amber-500/40 hover:bg-slate-950/80 transition-all duration-300 group text-left flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="w-11 h-11 bg-amber-500/10 text-amber-400 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300 shadow-sm border border-amber-500/20">
                      <Coins size={20} />
                    </div>
                    <h3 className="text-base font-black text-white group-hover:text-amber-400 transition-colors duration-200">Financial Advisory &amp; Credito</h3>
                    <p className="text-[11px] md:text-xs text-slate-400 leading-relaxed font-semibold">
                      Rendiamo l&apos;acquisizione sostenibile attraverso la leva finanziaria. Studio BP negozia direttamente con i principali istituti di credito partner per proporre finanziamenti, leasing e linee di credito vantaggiose su misura del tuo business plan.
                    </p>
                  </div>
                  <div className="pt-2 text-[10px] font-black uppercase text-amber-500 tracking-wider flex items-center gap-1 group-hover:gap-2 transition-all">
                    <span>Calcola Leva</span>
                    <ChevronRight size={10} />
                  </div>
                </div>

                {/* 4. Assistenza Legale - Studio BP */}
                <div className="p-6 md:p-8 bg-slate-950/45 border border-slate-800 rounded-2xl space-y-4 hover:border-amber-500/40 hover:bg-slate-950/80 transition-all duration-300 group text-left flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="w-11 h-11 bg-amber-500/10 text-amber-400 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300 shadow-sm border border-amber-500/20">
                      <Scale size={20} />
                    </div>
                    <h3 className="text-base font-black text-white group-hover:text-amber-400 transition-colors duration-200">Tutela Legale &amp; Debiti Aziendali</h3>
                    <p className="text-[11px] md:text-xs text-slate-400 leading-relaxed font-semibold">
                      Una spalla legale solida per gestire o ristrutturare posizioni debitorie complesse con banche, finanziarie, fisco (ex Equitalia) o fornitori. Strutturiamo soluzioni transattive protette per salvaguardare il patrimonio e dare continuità all&apos;attività.
                    </p>
                  </div>
                  <div className="pt-2 text-[10px] font-black uppercase text-amber-500 tracking-wider flex items-center gap-1 group-hover:gap-2 transition-all">
                    <span>Richiedi Supporto</span>
                    <ChevronRight size={10} />
                  </div>
                </div>

                {/* 5. Disbrigo Pratiche Amministrative */}
                <div className="p-6 md:p-8 bg-slate-950/45 border border-slate-800 rounded-2xl space-y-4 hover:border-amber-500/40 hover:bg-slate-950/80 transition-all duration-300 group text-left flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="w-11 h-11 bg-amber-500/10 text-amber-400 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300 shadow-sm border border-amber-500/20">
                      <FileText size={20} />
                    </div>
                    <h3 className="text-base font-black text-white group-hover:text-amber-400 transition-colors duration-200">Burocrazia Zero &amp; Licenze ADM</h3>
                    <p className="text-[11px] md:text-xs text-slate-400 leading-relaxed font-semibold">
                      Fattibilità, stesura e registrazione contratti. Gestiamo l&apos;intera trafila burocratica e il trasferimento delle licenze con Agenzia delle Dogane e dei Monopoli (tabacchi, giochi), Comuni (SCIA), Camere di Commercio, INPS e Agenzia delle Entrate.
                    </p>
                  </div>
                  <div className="pt-2 text-[10px] font-black uppercase text-amber-500 tracking-wider flex items-center gap-1 group-hover:gap-2 transition-all">
                    <span>Vedi Pratiche</span>
                    <ChevronRight size={10} />
                  </div>
                </div>

                {/* 6. Interior Design E Ristrutturazioni */}
                <div className="p-6 md:p-8 bg-slate-950/45 border border-slate-800 rounded-2xl space-y-4 hover:border-amber-500/40 hover:bg-slate-950/80 transition-all duration-300 group text-left flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="w-11 h-11 bg-amber-500/10 text-amber-400 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300 shadow-sm border border-amber-500/20">
                      <Building2 size={20} />
                    </div>
                    <h3 className="text-base font-black text-white group-hover:text-amber-400 transition-colors duration-200">Restyling &amp; Ammodernamento Locali</h3>
                    <p className="text-[11px] md:text-xs text-slate-400 leading-relaxed font-semibold">
                      Aumentiamo il valore percepito della tua attività per accelerare la vendita o rilanciarne il fatturato. Forniamo preventivi gratuiti e coordiniamo artigiani storici e interior designer per rinnovare i locali commerciali in tempi rapidi.
                    </p>
                  </div>
                  <div className="pt-2 text-[10px] font-black uppercase text-amber-500 tracking-wider flex items-center gap-1 group-hover:gap-2 transition-all">
                    <span>Richiedi Sopralluogo</span>
                    <ChevronRight size={10} />
                  </div>
                </div>

              </div>

            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* 3.2 B2C REAL ESTATE SERVICES HUB (Only visible when activeCategory === 'IMMOBILE') */}
      <AnimatePresence>
        {activeCategory === 'IMMOBILE' && (
          <motion.section 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.4, ease: 'easeInOut' }}
            className="overflow-hidden bg-slate-50 border-t border-b border-slate-200/60"
          >
            <div className="max-w-7xl mx-auto px-4 py-16 md:py-20">
              
              <div className="text-center space-y-3 mb-12 md:mb-16">
                <p className="text-[10px] md:text-xs font-black tracking-widest uppercase text-emerald-700">Servizi Immobiliari B2C</p>
                <h2 className="text-2xl md:text-4xl font-black tracking-tight text-slate-900">
                  La Tua Guida nella Compravendita Residenziale
                </h2>
                <div className="w-16 h-1 bg-emerald-500 mx-auto rounded-full mt-3" />
                <p className="text-slate-505 text-xs md:text-sm font-semibold max-w-2xl mx-auto leading-relaxed mt-2">
                  Studio BP Italia ti accompagna nell&apos;acquisto, nella vendita o nella valorizzazione del tuo patrimonio immobiliare. Mettiamo al tuo servizio professionalità ed esperienza con un supporto a 360° che include l&apos;accesso alle aste e la mediazione creditizia.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                
                {/* 1. Consulenza Immobiliare e Aste */}
                <div className="p-6 md:p-8 bg-white border border-slate-200 rounded-2xl space-y-4 hover:border-emerald-600/30 hover:shadow-lg transition-all duration-300 group text-left flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="w-11 h-11 bg-emerald-500/10 text-emerald-700 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300 shadow-xs border border-emerald-500/20">
                      <Home size={20} />
                    </div>
                    <h3 className="text-base font-black text-slate-900 group-hover:text-emerald-700 transition-colors duration-200">Consulenza &amp; Acquisto all&apos;Asta</h3>
                    <p className="text-[11px] md:text-xs text-slate-500 leading-relaxed font-semibold">
                      Sia sul mercato libero che nel mondo delle aste giudiziarie. Ti supportiamo nell&apos;acquisto della casa dei tuoi sogni o nella ricerca di immobili a reddito per investimento. Ti guidiamo in totale sicurezza e trasparenza in ogni fase dell&apos;asta, affiancandoti ad architetti, geometri, notai e legali esperti del settore.
                    </p>
                  </div>
                  <div className="pt-2 text-[10px] font-black uppercase text-emerald-700 tracking-wider flex items-center gap-1 group-hover:gap-2 transition-all">
                    <span>Scopri Servizio</span>
                    <ChevronRight size={10} />
                  </div>
                </div>

                {/* 2. Servizi Finanziari e Mutui */}
                <div className="p-6 md:p-8 bg-white border border-slate-200 rounded-2xl space-y-4 hover:border-emerald-600/30 hover:shadow-lg transition-all duration-300 group text-left flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="w-11 h-11 bg-emerald-500/10 text-emerald-700 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300 shadow-xs border border-emerald-500/20">
                      <Coins size={20} />
                    </div>
                    <h3 className="text-base font-black text-slate-900 group-hover:text-emerald-700 transition-colors duration-200">Mediazione Creditizia &amp; Supporto Mutui</h3>
                    <p className="text-[11px] md:text-xs text-slate-500 leading-relaxed font-semibold">
                      Troviamo la chiave finanziaria per il tuo acquisto. Grazie a solide partnership con molteplici istituti di credito nazionali, i nostri consulenti confrontano e selezionano le migliori proposte di mutuo sul mercato per garantirti il tasso di interesse più conveniente e delibere in tempi rapidi.
                    </p>
                  </div>
                  <div className="pt-2 text-[10px] font-black uppercase text-emerald-700 tracking-wider flex items-center gap-1 group-hover:gap-2 transition-all">
                    <span>Calcola Mutuo</span>
                    <ChevronRight size={10} />
                  </div>
                </div>

                {/* 3. Interior Design e Ristrutturazione */}
                <div className="p-6 md:p-8 bg-white border border-slate-200 rounded-2xl space-y-4 hover:border-emerald-600/30 hover:shadow-lg transition-all duration-300 group text-left flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="w-11 h-11 bg-emerald-500/10 text-emerald-700 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300 shadow-xs border border-emerald-500/20">
                      <Layers size={20} />
                    </div>
                    <h3 className="text-base font-black text-slate-900 group-hover:text-emerald-700 transition-colors duration-200">Interior Design &amp; Ristrutturazione</h3>
                    <p className="text-[11px] md:text-xs text-slate-500 leading-relaxed font-semibold">
                      Valorizziamo il tuo immobile per viverlo al meglio o massimizzarne il valore prima della vendita. Forniamo preventivi di spesa chiari e gratuiti, coordinando artigiani qualificati ed interior designer professionisti per ristrutturare i tuoi ambienti con standard qualitativi d&apos;eccellenza.
                    </p>
                  </div>
                  <div className="pt-2 text-[10px] font-black uppercase text-emerald-700 tracking-wider flex items-center gap-1 group-hover:gap-2 transition-all">
                    <span>Richiedi Progetto</span>
                    <ChevronRight size={10} />
                  </div>
                </div>

              </div>

            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* RISULTATI FILTRATI IN DIGITALE MEDIANTE LA RICERCA DINAMICA */}
      <section id="search-results-section" className="scroll-mt-24 px-4 py-8 max-w-7xl mx-auto w-full">
        {currentFilters && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }} 
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Filtro Sincronizzato con schema.prisma</p>
              <h2 className="text-xl font-extrabold text-slate-900 mt-0.5 flex items-center gap-2">
                <span>
                  {currentFilters.category === 'VENDUTI'
                    ? 'Immobili e Attività Venduti'
                    : `Risultati Correlati per ${currentFilters.category === 'IMMOBILE' ? 'Residenziale B2C' : 'Attività B2B'}`}
                </span>
                <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono">
                  {filteredListings.length} {filteredListings.length === 1 ? 'risultato trovato' : 'risultati trovati'}
                </span>
              </h2>
            </div>
            
            <button 
              onClick={handleResetFilters}
              className="text-xs font-bold text-red-650 bg-red-50 hover:bg-red-100 px-4 py-2 rounded-xl transition-colors shrink-0"
            >
              Rimuovi Filtro Ricerca
            </button>
          </motion.div>
        )}

        {currentFilters && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-5 bg-slate-900 text-white rounded-2xl border border-slate-800 shadow-md grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-left"
          >
            {/* Campo 1: Indirizzo / Quartiere / Città con suggerimenti */}
            <div className="space-y-1 relative">
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Indirizzo / Quartiere / Città</label>
              <input
                ref={addressInputRef}
                type="text"
                placeholder="Es. Lingotto Torino, via Passo Buole..."
                value={subAddressQuery}
                onChange={(e) => {
                  setSubAddressQuery(e.target.value);
                  setAddressSuggestionsOpen(true);
                  setAddressHighlight(-1);
                }}
                onFocus={() => setAddressSuggestionsOpen(true)}
                onBlur={() => setTimeout(() => setAddressSuggestionsOpen(false), 150)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setAddressSuggestionsOpen(false);
                    setAddressHighlight(-1);
                  } else if (e.key === 'ArrowDown' && addressSuggestions.length > 0) {
                    e.preventDefault();
                    setAddressSuggestionsOpen(true);
                    setAddressHighlight(h => Math.min(h + 1, addressSuggestions.length - 1));
                  } else if (e.key === 'ArrowUp' && addressSuggestions.length > 0) {
                    e.preventDefault();
                    setAddressHighlight(h => Math.max(h - 1, -1));
                  } else if (e.key === 'Enter' && addressHighlight >= 0 && addressSuggestions[addressHighlight]) {
                    e.preventDefault();
                    applyAddressSuggestion(addressSuggestions[addressHighlight]);
                  }
                }}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-amber-500 focus:outline-none"
              />
              {addressSuggestionsOpen && addressSuggestions.length > 0 && (
                <ul className="absolute z-30 left-0 right-0 top-full mt-1 bg-slate-950 border border-slate-700 rounded-xl shadow-xl overflow-hidden max-h-64 overflow-y-auto">
                  {addressSuggestions.map((sg, idx) => (
                    <li key={`${sg.type}-${sg.label}-${sg.detail}`}>
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          applyAddressSuggestion(sg);
                        }}
                        onMouseEnter={() => setAddressHighlight(idx)}
                        className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between gap-2 ${idx === addressHighlight ? 'bg-slate-800' : ''}`}
                      >
                        <span className="min-w-0">
                          <span className="text-[9px] font-bold uppercase tracking-wider text-amber-500 mr-1.5">{sg.type}</span>
                          <span className="text-white font-semibold">{sg.label}</span>
                          {sg.detail && <span className="text-slate-400"> · {sg.detail}</span>}
                        </span>
                        <span className="text-slate-500 shrink-0">{sg.count} {sg.count === 1 ? 'annuncio' : 'annunci'}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Campo 2: Ricerca Libera per Testo */}
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Ricerca Libera</label>
              <input
                type="text"
                placeholder="Titolo, rif. o parola chiave..."
                value={subSearchQuery}
                onChange={(e) => setSubSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-amber-500 focus:outline-none"
              />
            </div>

            {/* Campo 3: Tipo Contratto o Categoria (se VENDUTI) */}
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                {currentFilters.category === 'VENDUTI' ? 'Ambito' : 'Tipo Contratto'}
              </label>
              <select
                value={subContractType}
                onChange={(e) => setSubContractType(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-amber-500 focus:outline-none"
              >
                {currentFilters.category === 'VENDUTI' ? (
                  <>
                    <option value="Tutti">Tutti (Immobili e Attività)</option>
                    <option value="IMMOBILE">Solo Immobili</option>
                    <option value="BUSINESS">Solo Attività</option>
                  </>
                ) : (
                  <>
                    <option value="Tutti">Tutti i contratti</option>
                    <option value="VENDITA">Vendita</option>
                    <option value="AFFITTO">Affitto</option>
                  </>
                )}
              </select>
            </div>

            {currentFilters.category === 'IMMOBILE' ? (
              <>
                {/* Campo 4: Locali (Solo Immobili) */}
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Locali</label>
                  <select
                    value={subLocali}
                    onChange={(e) => setSubLocali(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-amber-500 focus:outline-none"
                  >
                    <option value="Tutti">Qualsiasi locale</option>
                    <option value="1">1 Locale (Monolocale)</option>
                    <option value="2">2 Locali (Bilocale)</option>
                    <option value="3">3 Locali (Trilocale)</option>
                    <option value="4+">4 o più Locali</option>
                  </select>
                </div>

                {/* Campo 5: Budget Massimo (Solo Immobili) */}
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Prezzo Massimo</label>
                  <select
                    value={subMaxPrice}
                    onChange={(e) => setSubMaxPrice(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-amber-500 focus:outline-none"
                  >
                    <option value="Tutti">Qualsiasi prezzo</option>
                    <option value="150000">Fino a € 150.000</option>
                    <option value="250000">Fino a € 250.000</option>
                    <option value="350000">Fino a € 350.000</option>
                    <option value="500000">Fino a € 500.000</option>
                    <option value="1000000">Fino a € 1.000.000</option>
                  </select>
                </div>
              </>
            ) : (
              <>
                {/* Campo 4: Settore Merceologico (Solo Business) */}
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Settore</label>
                  <select
                    value={subSector}
                    onChange={(e) => setSubSector(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-amber-500 focus:outline-none"
                  >
                    <option value="Tutti">Tutti i settori</option>
                    {uniqueSectors.map(sector => (
                      <option key={sector} value={sector}>{sector}</option>
                    ))}
                  </select>
                </div>

                {/* Campo 5: Budget Massimo (Solo Business) */}
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Fascia Mensile/Valore</label>
                  <select
                    value={subMaxPrice}
                    onChange={(e) => setSubMaxPrice(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-amber-500 focus:outline-none"
                  >
                    <option value="Tutti">Qualsiasi valore</option>
                    <option value="5000">Fino a € 5.000/mese</option>
                    <option value="15000">Fino a € 15.000/mese</option>
                    <option value="100000">Fino a € 100.000</option>
                    <option value="300000">Fino a € 300.000</option>
                  </select>
                </div>
              </>
            )}
          </motion.div>
        )}

        {currentFilters && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedFilteredListings.map((listing) => {
              const isImmobile = listing.categoria === 'IMMOBILE';
              return (
                <motion.div
                  key={listing.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  {isImmobile ? (
                    <PropertyCard 
                      listing={listing} 
                      details={listing.propertyDetails!} 
                      onSelect={(id) => {
                        const found = listings.find(l => l.id === id);
                        if (found) setSelectedListing(found);
                      }}
                    />
                  ) : (
                    <BusinessCard 
                      listing={listing} 
                      details={listing.businessDetails!} 
                      onSelect={(id) => {
                        const found = listings.find(l => l.id === id);
                        if (found) setSelectedListing(found);
                      }}
                    />
                  )}
                </motion.div>
              );
            })}
          </div>
        )}

        {currentFilters && filteredListings.length === 0 && (
          <div className="p-8 text-center bg-white rounded-2xl border border-slate-200">
            <Info size={30} className="text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">Nessun match riscontrato</p>
            <p className="text-xs text-slate-400 mt-0.5">Prova a rilassare i filtri di budget o di tipologia per trovare alternative commerciali.</p>
          </div>
        )}
      </section>

      {/* METODO STUDIO BP ITALIA & TRUST SIGNALS */}
      <section id="how-it-works" className="px-4 py-16 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="p-6 md:p-8 bg-white border border-slate-200 rounded-2xl space-y-3.5">
            <div className="w-10 h-10 bg-amber-500/10 text-amber-600 rounded-xl flex items-center justify-center font-bold">
              01
            </div>
            <h3 className="text-base font-extrabold text-slate-950">Analisi Pre-Valutativa Correlata</h3>
            <p className="text-xs text-slate-500 leading-relaxed font-semibold">
              I nostri broker uniscono le metriche patrimoniali fisiche dell&apos;immobile (nel modello B2C `PropertyDetails`) ai flussi di cassa o canoni di business (nel modello B2B `BusinessDetails`), offrendo relazioni stimate certificate.
            </p>
          </div>

          <div className="p-6 md:p-8 bg-white border border-slate-200 rounded-2xl space-y-3.5">
            <div className="w-10 h-10 bg-emerald-500/10 text-emerald-600 rounded-xl flex items-center justify-center font-bold">
              02
            </div>
            <h3 className="text-base font-extrabold text-slate-950">Riservatezza Assoluta B2B</h3>
            <p className="text-xs text-slate-500 leading-relaxed font-semibold">
              Perché la cessione d&apos;attività commerciale necessita di tatto. Lavoriamo solo con lead qualificati e catalogati, rilasciando la documentazione contabile solo previa ratifica di un accordo di non divulgazione NDA di persona.
            </p>
          </div>

          <div className="p-6 md:p-8 bg-white border border-slate-200 rounded-2xl space-y-3.5">
            <div className="w-10 h-10 bg-sky-500/10 text-sky-600 rounded-xl flex items-center justify-center font-bold">
              03
            </div>
            <h3 className="text-base font-extrabold text-slate-950">Lead Tracking in Tempo Reale</h3>
            <p className="text-xs text-slate-500 leading-relaxed font-semibold">
              Adottiamo un software proprietario basato su Prisma SQL che smista le richieste degli interessati direttamente al referente di zona, accorciando del 63% la latenza classica di risposta dei portali tradizionali.
            </p>
          </div>

        </div>
      </section>

      {/* FOOTER BAR */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-12 px-4 md:px-8 shrink-0 mt-auto">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-3">
              <LogoRound className="w-12 h-12 shrink-0" />
              <LogoRectangular className="h-9 w-auto" />
            </div>
            <p className="text-xs leading-relaxed max-w-sm text-slate-400 font-semibold">
              Società accreditata iscritta alla FIMAA. Agenzia professionale per la cessione di rami d&apos;azienda e intermediazione immobiliare di pregio su base fiduciaria nazionale.
            </p>
          </div>

          <div className="space-y-2 text-xs">
            <p className="font-bold text-white uppercase tracking-wider text-[11px]">Sede Centrale</p>
            <p className="font-semibold text-slate-400">Via Finalmarina, 23, 10126 Torino TO</p>
            <p className="font-semibold text-slate-400">P.IVA 12899630011</p>
            <p className="font-semibold text-slate-400">Iscrizione REA TO-1324537</p>
          </div>

          <div className="space-y-2 text-xs font-semibold">
            <p className="font-bold text-white uppercase tracking-wider text-[11px]">Database Tech Stack</p>
            <p className="text-slate-400">ORM Client: Prisma v5.9</p>
            <p className="text-slate-400">Database Engine: MySQL (Native)</p>
            <p className="text-slate-400">Next.js 15 App Router</p>
          </div>

        </div>

        <div className="max-w-7xl mx-auto pt-8 mt-8 border-t border-slate-800/80 flex flex-col sm:flex-row justify-between items-center text-[10px] uppercase font-bold tracking-widest text-slate-500 gap-4">
          <div className="flex flex-wrap justify-center sm:justify-start gap-x-4 gap-y-2">
            <span>© 2026 Studio BP Italia S.r.l. Tutti i diritti riservati.</span>
            <span>|</span>
            <Link href="/privacy" className="hover:text-amber-500 transition-colors cursor-pointer normal-case">
              Privacy Policy &amp; GDPR
            </Link>
            <span>|</span>
            <button 
              onClick={() => {
                localStorage.removeItem('sbp_gdpr_accepted');
                window.location.reload();
              }}
              className="hover:text-amber-500 transition-colors cursor-pointer uppercase font-bold text-[10px]"
            >
              Consenso Cookie
            </button>
          </div>
          <div className="flex gap-4">
            <span>Ingegneria Prisma Client</span>
            <span>MySQL Connection Secured</span>
          </div>
        </div>
      </footer>

      {/* MODALE DI CONVERSIONE LEAD (CRO INTERACTIVE POPUP) */}
      <AnimatePresence>
        {selectedListing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-slate-950/65 overflow-y-auto">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl relative border border-slate-100 flex flex-col text-left align-left"
            >
              
              {/* Stato di Invio con Successo animato */}
              {isSubmitLeadSuccess ? (
                <div className="p-8 text-center space-y-4 flex flex-col items-center justify-center min-h-[350px]">
                  <div className="w-16 h-16 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center animate-bounce">
                    <CheckCircle2 size={32} />
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900">Lead Ricevuto con Successo!</h3>
                  <p className="text-xs text-slate-500 font-semibold max-w-sm mx-auto leading-relaxed">
                    Complimenti. La richiesta di contatto è stata inserita ed associata all&apos;annuncio <strong className="text-slate-900">#{selectedListing.id}</strong> nello schema relazionale MySQL. Un consulente di Studio BP Italia ti ricontatterà a brevissimo.
                  </p>
                </div>
              ) : (
                <>
                  {/* Intestazione modale */}
                  <div className="p-6 bg-slate-900 text-white flex justify-between items-center relative">
                    <div>
                      <p className="text-[10px] font-extrabold text-amber-400 uppercase tracking-widest leading-none mb-1">Invia Manifestazione di Interesse</p>
                      <h3 className="font-extrabold text-base pr-6 truncate max-w-[340px]">{selectedListing.titolo}</h3>
                    </div>
                    <button 
                      onClick={() => setSelectedListing(null)}
                      className="text-slate-300 hover:text-white transition-colors bg-slate-800 hover:bg-slate-700 p-2 rounded-xl"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  {/* Riassunto del record correlato a cui associamo il lead */}
                  <div className="p-4 bg-slate-50 border-b border-rose-100/50 text-xs font-semibold flex items-center justify-between text-slate-650">
                    <span className="flex items-center gap-1">
                      <Database size={12} className="text-amber-500" />
                      Associazione: <strong className="text-slate-900">Listing (id: #{selectedListing.id})</strong>
                    </span>
                    <span className="text-slate-950 font-black">€ {selectedListing.prezzo.toLocaleString('it-IT')}</span>
                  </div>

                   {/* Form Leads */}
                  <form onSubmit={handleLeadSubmit} className="p-6 space-y-4">
                    
                    {/* Selettore Metodo di Contatto */}
                    <div className="space-y-1.5 align-left text-left">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Come preferisci essere ricontattato?</label>
                      <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
                        <button
                          type="button"
                          onClick={() => setLeadContactMethod('EMAIL')}
                          className={`py-2 px-3 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                            leadContactMethod === 'EMAIL'
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          <Mail size={13} />
                          <span>E-mail</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setLeadContactMethod('WHATSAPP')}
                          className={`py-2 px-3 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                            leadContactMethod === 'WHATSAPP'
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : 'text-slate-500 hover:text-slate-850'
                          }`}
                        >
                          <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.517 2.266 2.27 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.457L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.963C16.63 2.028 14.16 1.001 11.53 1.002c-5.437 0-9.862 4.371-9.865 9.801a9.74 9.74 0 0 0 1.502 4.845L1.921 20.62l5.064-1.32c1.547.84 3.097 1.272 4.662 1.272l.001-.018zM17.47 14.39c-.326-.162-1.926-.948-2.221-1.055-.297-.108-.513-.162-.73.162-.216.324-.838 1.055-1.027 1.27-.189.217-.378.243-.704.082-.325-.162-1.372-.505-2.613-1.613-.966-.862-1.618-1.927-1.808-2.251-.19-.324-.02-.499.143-.66.147-.145.325-.378.487-.568.162-.189.216-.324.325-.54.109-.217.054-.405-.027-.568-.08-.162-.73-1.758-1.002-2.407-.265-.636-.53-.55-.73-.56-.19-.01-.405-.01-.62-.01-.215 0-.567.08-.864.405-.297.324-1.135 1.108-1.135 2.703 0 1.594 1.162 3.134 1.324 3.35.162.216 2.284 3.488 5.533 4.894.773.334 1.377.534 1.847.683.777.247 1.484.212 2.04.13.62-.092 1.925-.786 2.196-1.517.27-.73.27-1.353.19-1.485-.08-.135-.297-.216-.622-.38z"/>
                          </svg>
                          <span>WhatsApp</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Campo Nome */}
                      <div className="space-y-1.5 align-left text-left">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nome Completo *</label>
                        <input 
                          type="text" 
                          required
                          placeholder="es. Mario Rossi"
                          value={newLeadForm.nome}
                          onChange={(e) => setNewLeadForm({ ...newLeadForm, nome: e.target.value })}
                          className="w-full text-xs px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                        />
                      </div>

                      {/* Campo Email */}
                      <div className="space-y-1.5 align-left text-left">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Indirizzo Email *</label>
                        <input 
                          type="email" 
                          required
                          placeholder="es. mario.rossi@email.it"
                          value={newLeadForm.email}
                          onChange={(e) => setNewLeadForm({ ...newLeadForm, email: e.target.value })}
                          className="w-full text-xs px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                        />
                      </div>
                    </div>

                    {/* Telefono */}
                    <div className="space-y-1.5 align-left text-left">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Numero di Telefono *</label>
                      <input 
                        type="tel" 
                        required
                        placeholder="es. +39 333 1234567"
                        value={newLeadForm.telefono}
                        onChange={(e) => setNewLeadForm({ ...newLeadForm, telefono: e.target.value })}
                        className="w-full text-xs px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                      />
                    </div>

                    {/* Messaggio */}
                    <div className="space-y-1.5 align-left text-left">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Messaggio aggiuntivo per i Broker</label>
                      <textarea
                        rows={3}
                        placeholder={`Ciao, sono molto interessato all'annuncio "${selectedListing.titolo}". Vorrei ricevere maggiori informazioni.`}
                        value={newLeadForm.messaggio}
                        onChange={(e) => setNewLeadForm({ ...newLeadForm, messaggio: e.target.value })}
                        className="w-full text-xs px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 resize-none"
                      />
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        className={`w-full py-3.5 rounded-xl text-white font-extrabold text-xs uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer ${
                          leadContactMethod === 'WHATSAPP'
                            ? 'bg-emerald-600 hover:bg-emerald-700'
                            : selectedListing.categoria === 'IMMOBILE'
                            ? 'bg-emerald-800 hover:bg-emerald-950'
                            : 'bg-slate-900 hover:bg-black'
                        }`}
                      >
                        {leadContactMethod === 'WHATSAPP' ? (
                          <>
                            <svg className="w-3.5 h-3.5 fill-current text-white" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.517 2.266 2.27 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.457L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.963C16.63 2.028 14.16 1.001 11.53 1.002c-5.437 0-9.862 4.371-9.865 9.801a9.74 9.74 0 0 0 1.502 4.845L1.921 20.62l5.064-1.32c1.547.84 3.097 1.272 4.662 1.272l.001-.018zM17.47 14.39c-.326-.162-1.926-.948-2.221-1.055-.297-.108-.513-.162-.73.162-.216.324-.838 1.055-1.027 1.27-.189.217-.378.243-.704.082-.325-.162-1.372-.505-2.613-1.613-.966-.862-1.618-1.927-1.808-2.251-.19-.324-.02-.499.143-.66.147-.145.325-.378.487-.568.162-.189.216-.324.325-.54.109-.217.054-.405-.027-.568-.08-.162-.73-1.758-1.002-2.407-.265-.636-.53-.55-.73-.56-.19-.01-.405-.01-.62-.01-.215 0-.567.08-.864.405-.297.324-1.135 1.108-1.135 2.703 0 1.594 1.162 3.134 1.324 3.35.162.216 2.284 3.488 5.533 4.894.773.334 1.377.534 1.847.683.777.247 1.484.212 2.04.13.62-.092 1.925-.786 2.196-1.517.27-.73.27-1.353.19-1.485-.08-.135-.297-.216-.622-.38z"/>
                            </svg>
                            <span>Contatta via WhatsApp</span>
                          </>
                        ) : (
                          <>
                            <Send size={12} />
                            <span>Invia Richiesta E-mail &amp; Salva nel DB</span>
                          </>
                        )}
                      </button>
                      <p className="text-[10px] text-slate-400 text-center mt-3 font-semibold leading-relaxed">
                        {leadContactMethod === 'WHATSAPP'
                          ? `Inviando, verrai reindirizzato a WhatsApp per scrivere direttamente a +39 379 231 9582. Registreremo anche il lead nel database MySQL per tracciabilità.`
                          : `Inviando questo form, registreremo la richiesta nel database MySQL e notificheremo i broker responsabili via e-mail.`}
                      </p>
                    </div>

                  </form>
                </>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* GDPR Consent Cookie Banner */}
      <GdprBanner />

    </div>
  );
}
