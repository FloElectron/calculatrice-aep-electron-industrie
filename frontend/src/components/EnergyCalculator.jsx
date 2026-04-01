/**
 * Calculatrice de Potentiel Énergétique AEP
 * 
 * Application autonome pour calculer le potentiel énergétique d'un réseau 
 * d'Alimentation en Eau Potable (AEP) à partir de la pression, du débit,
 * du rendement et d'une durée d'exploitation.
 * 
 * Formules utilisées:
 * - Si débit en m³/h : P(W) = 27.78 × pression(bar) × débit(m³/h)
 * - Si débit en L/min : P(W) = 1.667 × pression(bar) × débit(L/min)
 * - Puissance utile : P utile = P théorique × rendement
 * - Energie : E(kWh) = P(kW) × durée(h)
 */

import React, { useState, useMemo, useCallback } from 'react';
import { 
  Calculator, 
  Download, 
  RotateCcw, 
  Copy, 
  ChevronDown, 
  ChevronUp,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Info,
  Zap,
  Droplets,
  Gauge,
  Clock,
  Check
} from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Slider } from './ui/slider';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { 
  Collapsible, 
  CollapsibleContent, 
  CollapsibleTrigger 
} from './ui/collapsible';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from './ui/tooltip';
import { toast } from 'sonner';

// ============================================================================
// CONSTANTES ET CONFIGURATION
// ============================================================================

// Pressions disponibles (1 à 8 bars)
const PRESSIONS = [1, 2, 3, 4, 5, 6, 7, 8];

// Débits selon l'unité
const DEBITS_LMIN = [1, 10, 20, 50, 100];
const DEBITS_M3H = [1, 5, 10, 50, 100];

// Rendements disponibles
const RENDEMENTS = [50, 60, 70, 80];

// Modes de durée avec leurs heures associées
const MODES_DUREE = {
  journalier: { label: 'Journalier', heures: 24 },
  mensuel: { label: 'Mensuel', heures: 24 * 30 },
  annuel: { label: 'Annuel', heures: 24 * 365 }
};

// Valeurs par défaut
const DEFAULTS = {
  pression: 4,
  unite: 'm3h',
  debit: 10,
  rendement: 70,
  mode: 'journalier'
};

// ============================================================================
// FONCTIONS DE CALCUL
// ============================================================================

/**
 * Calcule la puissance théorique en Watts
 * @param {number} pression - Pression en bars
 * @param {number} debit - Débit
 * @param {string} unite - Unité de débit ('lmin' ou 'm3h')
 * @returns {number} Puissance théorique en W
 */
const calculerPuissanceTheorique = (pression, debit, unite) => {
  if (unite === 'm3h') {
    return 27.78 * pression * debit;
  } else {
    return 1.667 * pression * debit;
  }
};

/**
 * Calcule la puissance utile en Watts
 * @param {number} puissanceTheorique - Puissance théorique en W
 * @param {number} rendement - Rendement en pourcentage
 * @returns {number} Puissance utile en W
 */
const calculerPuissanceUtile = (puissanceTheorique, rendement) => {
  return puissanceTheorique * (rendement / 100);
};

/**
 * Calcule l'énergie en kWh
 * @param {number} puissanceKW - Puissance en kW
 * @param {number} heures - Durée en heures
 * @returns {number} Énergie en kWh
 */
const calculerEnergie = (puissanceKW, heures) => {
  return puissanceKW * heures;
};

/**
 * Formate un nombre avec séparateur de milliers
 * @param {number} value - Valeur à formater
 * @param {number} decimals - Nombre de décimales
 * @returns {string} Valeur formatée
 */
const formatNumber = (value, decimals = 2) => {
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value);
};

// ============================================================================
// COMPOSANT PRINCIPAL
// ============================================================================

export const EnergyCalculator = () => {
  // États des paramètres
  const [pression, setPression] = useState(DEFAULTS.pression);
  const [unite, setUnite] = useState(DEFAULTS.unite);
  const [debit, setDebit] = useState(DEFAULTS.debit);
  const [rendement, setRendement] = useState(DEFAULTS.rendement);
  const [mode, setMode] = useState(DEFAULTS.mode);
  
  // États UI
  const [showTable, setShowTable] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [copied, setCopied] = useState(false);

  // Débits disponibles selon l'unité
  const debitsDisponibles = unite === 'lmin' ? DEBITS_LMIN : DEBITS_M3H;

  // Ajuster le débit si nécessaire lors du changement d'unité
  const handleUniteChange = (newUnite) => {
    setUnite(newUnite);
    const newDebits = newUnite === 'lmin' ? DEBITS_LMIN : DEBITS_M3H;
    if (!newDebits.includes(debit)) {
      setDebit(newDebits[2]); // Valeur médiane
    }
  };

  // Durée en heures selon le mode
  const dureeHeures = MODES_DUREE[mode].heures;

  // ============================================================================
  // CALCULS DES RÉSULTATS PRINCIPAUX
  // ============================================================================
  
  const resultats = useMemo(() => {
    const puissanceTheoriqueW = calculerPuissanceTheorique(pression, debit, unite);
    const puissanceTheoriqueKW = puissanceTheoriqueW / 1000;
    const puissanceUtileW = calculerPuissanceUtile(puissanceTheoriqueW, rendement);
    const puissanceUtileKW = puissanceUtileW / 1000;
    const energieTheoriqueKWh = calculerEnergie(puissanceTheoriqueKW, dureeHeures);
    const energieUtileKWh = calculerEnergie(puissanceUtileKW, dureeHeures);

    return {
      puissanceTheoriqueW,
      puissanceTheoriqueKW,
      puissanceUtileW,
      puissanceUtileKW,
      energieTheoriqueKWh,
      energieUtileKWh
    };
  }, [pression, debit, unite, rendement, dureeHeures]);

  // ============================================================================
  // GÉNÉRATION DU TABLEAU DE COMBINAISONS
  // ============================================================================
  
  const tableauCombinaisons = useMemo(() => {
    const combinaisons = [];
    
    // Toutes les combinaisons avec les deux unités
    ['lmin', 'm3h'].forEach(u => {
      const debits = u === 'lmin' ? DEBITS_LMIN : DEBITS_M3H;
      
      PRESSIONS.forEach(p => {
        debits.forEach(d => {
          const puissanceTheoriqueW = calculerPuissanceTheorique(p, d, u);
          const puissanceTheoriqueKW = puissanceTheoriqueW / 1000;
          const puissanceUtileW = calculerPuissanceUtile(puissanceTheoriqueW, rendement);
          const puissanceUtileKW = puissanceUtileW / 1000;
          const energieTheoriqueKWh = calculerEnergie(puissanceTheoriqueKW, dureeHeures);
          const energieUtileKWh = calculerEnergie(puissanceUtileKW, dureeHeures);

          combinaisons.push({
            pression: p,
            debit: d,
            unite: u,
            uniteLabel: u === 'lmin' ? 'L/min' : 'm³/h',
            rendement,
            mode: MODES_DUREE[mode].label,
            puissanceTheoriqueW,
            puissanceTheoriqueKW,
            puissanceUtileW,
            puissanceUtileKW,
            energieTheoriqueKWh,
            energieUtileKWh,
            // Marqueur pour identifier la sélection actuelle
            isSelected: p === pression && d === debit && u === unite
          });
        });
      });
    });

    return combinaisons;
  }, [rendement, mode, dureeHeures, pression, debit, unite]);

  // Filtrage du tableau
  const tableauFiltre = useMemo(() => {
    if (!searchTerm) return tableauCombinaisons;
    
    const term = searchTerm.toLowerCase();
    return tableauCombinaisons.filter(row => 
      row.pression.toString().includes(term) ||
      row.debit.toString().includes(term) ||
      row.uniteLabel.toLowerCase().includes(term) ||
      row.mode.toLowerCase().includes(term)
    );
  }, [tableauCombinaisons, searchTerm]);

  // Tri du tableau
  const tableauTrie = useMemo(() => {
    if (!sortConfig.key) return tableauFiltre;
    
    return [...tableauFiltre].sort((a, b) => {
      let aValue = a[sortConfig.key];
      let bValue = b[sortConfig.key];
      
      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }
      
      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [tableauFiltre, sortConfig]);

  // Fonction de tri
  const handleSort = (key) => {
    setSortConfig(current => ({
      key,
      direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  // Icône de tri
  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <ArrowUpDown className="h-3 w-3" />;
    return sortConfig.direction === 'asc' 
      ? <ArrowUp className="h-3 w-3" /> 
      : <ArrowDown className="h-3 w-3" />;
  };

  // ============================================================================
  // ACTIONS
  // ============================================================================

  // Réinitialiser aux valeurs par défaut
  const handleReset = useCallback(() => {
    setPression(DEFAULTS.pression);
    setUnite(DEFAULTS.unite);
    setDebit(DEFAULTS.debit);
    setRendement(DEFAULTS.rendement);
    setMode(DEFAULTS.mode);
    setSearchTerm('');
    setSortConfig({ key: null, direction: 'asc' });
    toast.success('Paramètres réinitialisés');
  }, []);

  // Copier les résultats
  const handleCopy = useCallback(() => {
    const uniteLabel = unite === 'lmin' ? 'L/min' : 'm³/h';
    const text = `
Calculatrice AEP - Résultats
=============================
Paramètres:
- Pression: ${pression} bar
- Débit: ${debit} ${uniteLabel}
- Rendement: ${rendement}%
- Mode: ${MODES_DUREE[mode].label} (${dureeHeures}h)

Résultats:
- Puissance théorique: ${formatNumber(resultats.puissanceTheoriqueW)} W (${formatNumber(resultats.puissanceTheoriqueKW)} kW)
- Puissance utile: ${formatNumber(resultats.puissanceUtileW)} W (${formatNumber(resultats.puissanceUtileKW)} kW)
- Énergie théorique: ${formatNumber(resultats.energieTheoriqueKWh)} kWh
- Énergie utile: ${formatNumber(resultats.energieUtileKWh)} kWh
    `.trim();
    
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      toast.success('Résultats copiés dans le presse-papiers');
      setTimeout(() => setCopied(false), 2000);
    });
  }, [pression, debit, unite, rendement, mode, dureeHeures, resultats]);

  // Export CSV
  const handleExportCSV = useCallback(() => {
    // En-têtes
    const headers = [
      'Pression (bar)',
      'Débit',
      'Unité',
      'Rendement (%)',
      'Mode',
      'Puissance théorique (W)',
      'Puissance théorique (kW)',
      'Puissance utile (W)',
      'Puissance utile (kW)',
      'Énergie théorique (kWh)',
      'Énergie utile (kWh)'
    ];
    
    // Données
    const rows = tableauTrie.map(row => [
      row.pression,
      row.debit,
      row.uniteLabel,
      row.rendement,
      row.mode,
      row.puissanceTheoriqueW.toFixed(2),
      row.puissanceTheoriqueKW.toFixed(4),
      row.puissanceUtileW.toFixed(2),
      row.puissanceUtileKW.toFixed(4),
      row.energieTheoriqueKWh.toFixed(2),
      row.energieUtileKWh.toFixed(2)
    ]);
    
    // Création du CSV avec BOM pour Excel
    const BOM = '\uFEFF';
    const csv = BOM + [
      headers.join(';'),
      ...rows.map(row => row.join(';'))
    ].join('\r\n');
    
    // Téléchargement
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'calculatrice_potentiel_aep.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast.success('Export CSV téléchargé');
  }, [tableauTrie]);

  // ============================================================================
  // RENDU
  // ============================================================================

  return (
    <TooltipProvider>
      <div 
        className="min-h-screen bg-[#F8FAFC] p-4 md:p-6 lg:p-8"
        data-testid="energy-calculator-container"
      >
        <div className="max-w-7xl mx-auto space-y-6">
          
          {/* En-tête */}
          <header className="text-center space-y-2 mb-8">
            <div className="flex items-center justify-center gap-3">
              <Zap className="h-8 w-8 text-[#1E3A8A]" />
              <h1 
                className="text-2xl md:text-3xl lg:text-4xl font-semibold text-[#0F172A] tracking-tight"
                style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}
                data-testid="calculator-title"
              >
                Calculatrice de potentiel énergétique AEP
              </h1>
            </div>
            <p className="text-sm md:text-base text-[#475569] max-w-2xl mx-auto">
              Estimation du potentiel théorique et utile d'un réseau d'Alimentation en Eau Potable
            </p>
          </header>

          {/* Grille principale: Paramètres + Résultats */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Carte des paramètres */}
            <Card className="border border-[#CBD5E1] rounded-sm shadow-none">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg font-semibold text-[#0F172A] flex items-center gap-2">
                  <Gauge className="h-5 w-5 text-[#1E3A8A]" />
                  Paramètres de calcul
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                
                {/* Pression */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium text-[#0F172A]">
                      Pression
                    </Label>
                    <Badge 
                      variant="secondary" 
                      className="font-mono-data bg-[#E2E8F0] text-[#0F172A] rounded-sm"
                      data-testid="pression-badge"
                    >
                      {pression} bar
                    </Badge>
                  </div>
                  <Slider
                    data-testid="pression-slider"
                    value={[pression]}
                    onValueChange={(v) => setPression(v[0])}
                    min={1}
                    max={8}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-[#475569] font-mono-data">
                    {PRESSIONS.map(p => (
                      <span key={p}>{p}</span>
                    ))}
                  </div>
                </div>

                <Separator className="bg-[#CBD5E1]" />

                {/* Unité de débit */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-[#0F172A]">
                    Unité de débit
                  </Label>
                  <Select 
                    value={unite} 
                    onValueChange={handleUniteChange}
                    data-testid="unite-select"
                  >
                    <SelectTrigger 
                      className="w-full border-[#CBD5E1] rounded-sm font-mono-data"
                      data-testid="unite-trigger"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="lmin" data-testid="unite-lmin">L/min</SelectItem>
                      <SelectItem value="m3h" data-testid="unite-m3h">m³/h</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Débit */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-[#0F172A]">
                    Débit ({unite === 'lmin' ? 'L/min' : 'm³/h'})
                  </Label>
                  
                  {/* Champ de saisie libre */}
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      min="0.1"
                      step="0.1"
                      value={debit}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (!isNaN(val) && val > 0) {
                          setDebit(val);
                        }
                      }}
                      className="flex-1 border-[#CBD5E1] rounded-sm font-mono-data"
                      data-testid="debit-input"
                      placeholder="Saisir un débit"
                    />
                    <span className="flex items-center text-sm text-[#475569] font-mono-data min-w-[50px]">
                      {unite === 'lmin' ? 'L/min' : 'm³/h'}
                    </span>
                  </div>
                  
                  {/* Suggestions de débits prédéfinis */}
                  <div className="flex flex-wrap gap-2">
                    <span className="text-xs text-[#475569] self-center mr-1">Suggestions :</span>
                    {debitsDisponibles.map(d => (
                      <Button
                        key={d}
                        variant={debit === d ? "default" : "outline"}
                        size="sm"
                        onClick={() => setDebit(d)}
                        className={`h-7 px-3 text-xs font-mono-data rounded-sm ${
                          debit === d 
                            ? 'bg-[#1E3A8A] hover:bg-[#172554] text-white' 
                            : 'border-[#CBD5E1] text-[#0F172A] hover:bg-[#F1F5F9]'
                        }`}
                        data-testid={`debit-suggestion-${d}`}
                      >
                        {d}
                      </Button>
                    ))}
                  </div>
                </div>

                <Separator className="bg-[#CBD5E1]" />

                {/* Rendement */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-[#0F172A]">
                    Rendement de la turbine
                  </Label>
                  <Select 
                    value={rendement.toString()} 
                    onValueChange={(v) => setRendement(Number(v))}
                    data-testid="rendement-select"
                  >
                    <SelectTrigger 
                      className="w-full border-[#CBD5E1] rounded-sm font-mono-data"
                      data-testid="rendement-trigger"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {RENDEMENTS.map(r => (
                        <SelectItem 
                          key={r} 
                          value={r.toString()}
                          data-testid={`rendement-${r}`}
                        >
                          {r} %
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Mode de durée */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-[#0F172A] flex items-center gap-2">
                    <Clock className="h-4 w-4 text-[#475569]" />
                    Mode de durée
                  </Label>
                  <Select 
                    value={mode} 
                    onValueChange={setMode}
                    data-testid="mode-select"
                  >
                    <SelectTrigger 
                      className="w-full border-[#CBD5E1] rounded-sm"
                      data-testid="mode-trigger"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(MODES_DUREE).map(([key, { label, heures }]) => (
                        <SelectItem 
                          key={key} 
                          value={key}
                          data-testid={`mode-${key}`}
                        >
                          {label} ({heures} h)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Separator className="bg-[#CBD5E1]" />

                {/* Boutons d'action */}
                <div className="flex flex-wrap gap-3 pt-2">
                  <Button
                    onClick={handleReset}
                    variant="outline"
                    className="flex-1 min-w-[120px] border-[#CBD5E1] text-[#0F172A] hover:bg-[#F1F5F9] rounded-sm uppercase text-xs tracking-wide"
                    data-testid="reset-button"
                  >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Réinitialiser
                  </Button>
                  <Button
                    onClick={handleCopy}
                    className="flex-1 min-w-[120px] bg-[#1E3A8A] hover:bg-[#172554] text-white rounded-sm uppercase text-xs tracking-wide"
                    data-testid="copy-button"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 mr-2" />
                        Copié !
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 mr-2" />
                        Copier
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Carte des résultats */}
            <Card 
              className="bg-[#1E3A8A] border-0 rounded-sm shadow-none"
              data-testid="results-card"
            >
              <CardHeader className="pb-4">
                <CardTitle className="text-lg font-semibold text-white flex items-center gap-2">
                  <Calculator className="h-5 w-5" />
                  Résultats de calcul
                </CardTitle>
                <CardDescription className="text-[#93C5FD] text-sm">
                  Mode: {MODES_DUREE[mode].label} ({formatNumber(dureeHeures, 0)} heures)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                
                {/* Puissance théorique */}
                <div className="bg-[#172554]/50 rounded-sm p-4">
                  <div className="text-[#93C5FD] text-xs uppercase tracking-wider mb-1">
                    Puissance théorique
                  </div>
                  <div className="flex items-baseline gap-3">
                    <span 
                      className="text-3xl font-semibold text-white font-mono-data"
                      data-testid="puissance-theorique-kw"
                    >
                      {formatNumber(resultats.puissanceTheoriqueKW)}
                    </span>
                    <span className="text-[#93C5FD]">kW</span>
                    <span className="text-sm text-[#93C5FD] font-mono-data">
                      ({formatNumber(resultats.puissanceTheoriqueW)} W)
                    </span>
                  </div>
                </div>

                {/* Puissance utile */}
                <div className="bg-[#059669]/30 rounded-sm p-4 border border-[#059669]/50">
                  <div className="text-[#6EE7B7] text-xs uppercase tracking-wider mb-1 flex items-center gap-2">
                    Puissance utile
                    <Tooltip>
                      <TooltipTrigger>
                        <Info className="h-3 w-3" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs">
                        <p>Puissance théorique × rendement ({rendement}%)</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <div className="flex items-baseline gap-3">
                    <span 
                      className="text-3xl font-semibold text-white font-mono-data"
                      data-testid="puissance-utile-kw"
                    >
                      {formatNumber(resultats.puissanceUtileKW)}
                    </span>
                    <span className="text-[#6EE7B7]">kW</span>
                    <span className="text-sm text-[#6EE7B7] font-mono-data">
                      ({formatNumber(resultats.puissanceUtileW)} W)
                    </span>
                  </div>
                </div>

                <Separator className="bg-[#3B82F6]/30" />

                {/* Énergies */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-[#172554]/50 rounded-sm p-4">
                    <div className="text-[#93C5FD] text-xs uppercase tracking-wider mb-1">
                      Énergie théorique
                    </div>
                    <div className="flex flex-col">
                      <span 
                        className="text-2xl font-semibold text-white font-mono-data"
                        data-testid="energie-theorique-kwh"
                      >
                        {formatNumber(resultats.energieTheoriqueKWh)}
                      </span>
                      <span className="text-[#93C5FD] text-sm">kWh</span>
                    </div>
                  </div>
                  <div className="bg-[#059669]/30 rounded-sm p-4 border border-[#059669]/50">
                    <div className="text-[#6EE7B7] text-xs uppercase tracking-wider mb-1">
                      Énergie utile
                    </div>
                    <div className="flex flex-col">
                      <span 
                        className="text-2xl font-semibold text-white font-mono-data"
                        data-testid="energie-utile-kwh"
                      >
                        {formatNumber(resultats.energieUtileKWh)}
                      </span>
                      <span className="text-[#6EE7B7] text-sm">kWh</span>
                    </div>
                  </div>
                </div>

                {/* Récapitulatif des paramètres */}
                <div className="bg-[#172554]/30 rounded-sm p-3 mt-4">
                  <div className="text-xs text-[#93C5FD] flex flex-wrap gap-x-4 gap-y-1 font-mono-data">
                    <span>Pression: {pression} bar</span>
                    <span>Débit: {debit} {unite === 'lmin' ? 'L/min' : 'm³/h'}</span>
                    <span>Rendement: {rendement}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Note technique */}
          <Card className="border-l-4 border-l-[#1E3A8A] border-[#CBD5E1] bg-[#F1F5F9] rounded-sm shadow-none">
            <CardContent className="py-4">
              <div className="flex gap-3">
                <Info className="h-5 w-5 text-[#1E3A8A] flex-shrink-0 mt-0.5" />
                <div className="space-y-2 text-sm text-[#475569]">
                  <p className="font-medium text-[#0F172A]">Hypothèses de calcul</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>
                      <strong>Puissance théorique:</strong> Potentiel hydraulique maximal calculé à partir de la pression et du débit
                      (P = 27,78 × Q × H pour m³/h ou P = 1,667 × Q × H pour L/min)
                    </li>
                    <li>
                      <strong>Puissance utile:</strong> Puissance réellement exploitable après application du rendement de la turbine
                    </li>
                    <li>
                      <strong>Énergie:</strong> Quantité d'énergie produite sur la période sélectionnée (E = P × t)
                    </li>
                  </ul>
                  <p className="text-xs italic pt-2 border-t border-[#CBD5E1]">
                    <Droplets className="h-3 w-3 inline mr-1" />
                    Note: La récupération réelle dépend des contraintes hydrauliques du réseau (pertes de charge, variations de débit, 
                    disponibilité du point de prélèvement). Ces valeurs sont des estimations théoriques.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tableau des combinaisons */}
          <Collapsible open={showTable} onOpenChange={setShowTable}>
            <Card className="border border-[#CBD5E1] rounded-sm shadow-none">
              <CardHeader className="pb-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <CollapsibleTrigger asChild>
                    <Button 
                      variant="ghost" 
                      className="p-0 h-auto font-semibold text-lg text-[#0F172A] hover:bg-transparent justify-start"
                      data-testid="toggle-table-button"
                    >
                      {showTable ? (
                        <ChevronUp className="h-5 w-5 mr-2 text-[#1E3A8A]" />
                      ) : (
                        <ChevronDown className="h-5 w-5 mr-2 text-[#1E3A8A]" />
                      )}
                      Tableau des combinaisons
                      <Badge variant="secondary" className="ml-2 font-mono-data text-xs">
                        {tableauTrie.length} lignes
                      </Badge>
                    </Button>
                  </CollapsibleTrigger>
                  
                  <div className="flex flex-wrap items-center gap-3">
                    {/* Recherche */}
                    <div className="relative flex-1 min-w-[200px] sm:flex-initial">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#475569]" />
                      <Input
                        placeholder="Rechercher..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-9 border-[#CBD5E1] rounded-sm text-sm"
                        data-testid="search-input"
                      />
                    </div>
                    
                    {/* Export CSV */}
                    <Button
                      onClick={handleExportCSV}
                      className="bg-[#1E3A8A] hover:bg-[#172554] text-white rounded-sm uppercase text-xs tracking-wide"
                      data-testid="export-csv-button"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Exporter CSV
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              <CollapsibleContent>
                <CardContent className="pt-0">
                  <div className="overflow-x-auto -mx-6 px-6">
                    <Table data-testid="combinations-table">
                      <TableHeader className="sticky top-0 bg-white z-10">
                        <TableRow className="border-b-2 border-[#CBD5E1]">
                          <TableHead 
                            className="cursor-pointer hover:bg-[#F1F5F9] transition-colors text-xs font-semibold text-[#0F172A]"
                            onClick={() => handleSort('pression')}
                            data-testid="sort-pression"
                          >
                            <div className="flex items-center gap-1">
                              Pression (bar)
                              {getSortIcon('pression')}
                            </div>
                          </TableHead>
                          <TableHead 
                            className="cursor-pointer hover:bg-[#F1F5F9] transition-colors text-xs font-semibold text-[#0F172A]"
                            onClick={() => handleSort('debit')}
                            data-testid="sort-debit"
                          >
                            <div className="flex items-center gap-1">
                              Débit
                              {getSortIcon('debit')}
                            </div>
                          </TableHead>
                          <TableHead 
                            className="cursor-pointer hover:bg-[#F1F5F9] transition-colors text-xs font-semibold text-[#0F172A]"
                            onClick={() => handleSort('unite')}
                            data-testid="sort-unite"
                          >
                            <div className="flex items-center gap-1">
                              Unité
                              {getSortIcon('unite')}
                            </div>
                          </TableHead>
                          <TableHead className="text-xs font-semibold text-[#0F172A]">Rendement</TableHead>
                          <TableHead className="text-xs font-semibold text-[#0F172A]">Mode</TableHead>
                          <TableHead 
                            className="cursor-pointer hover:bg-[#F1F5F9] transition-colors text-xs font-semibold text-[#0F172A] text-right"
                            onClick={() => handleSort('puissanceTheoriqueW')}
                            data-testid="sort-puissance-theo"
                          >
                            <div className="flex items-center justify-end gap-1">
                              P. théo. (W)
                              {getSortIcon('puissanceTheoriqueW')}
                            </div>
                          </TableHead>
                          <TableHead className="text-xs font-semibold text-[#0F172A] text-right">P. théo. (kW)</TableHead>
                          <TableHead 
                            className="cursor-pointer hover:bg-[#F1F5F9] transition-colors text-xs font-semibold text-[#0F172A] text-right"
                            onClick={() => handleSort('puissanceUtileW')}
                            data-testid="sort-puissance-utile"
                          >
                            <div className="flex items-center justify-end gap-1">
                              P. utile (W)
                              {getSortIcon('puissanceUtileW')}
                            </div>
                          </TableHead>
                          <TableHead className="text-xs font-semibold text-[#0F172A] text-right">P. utile (kW)</TableHead>
                          <TableHead 
                            className="cursor-pointer hover:bg-[#F1F5F9] transition-colors text-xs font-semibold text-[#0F172A] text-right"
                            onClick={() => handleSort('energieTheoriqueKWh')}
                            data-testid="sort-energie-theo"
                          >
                            <div className="flex items-center justify-end gap-1">
                              E. théo. (kWh)
                              {getSortIcon('energieTheoriqueKWh')}
                            </div>
                          </TableHead>
                          <TableHead 
                            className="cursor-pointer hover:bg-[#F1F5F9] transition-colors text-xs font-semibold text-[#0F172A] text-right"
                            onClick={() => handleSort('energieUtileKWh')}
                            data-testid="sort-energie-utile"
                          >
                            <div className="flex items-center justify-end gap-1">
                              E. utile (kWh)
                              {getSortIcon('energieUtileKWh')}
                            </div>
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {tableauTrie.map((row, index) => (
                          <TableRow 
                            key={`${row.pression}-${row.debit}-${row.unite}`}
                            className={`
                              transition-colors duration-150
                              ${row.isSelected ? 'aep-row-highlight' : ''}
                              ${row.unite === 'lmin' ? 'aep-table-row-lmin' : 'aep-table-row-m3h'}
                              hover:bg-[#DBEAFE]/50
                            `}
                            data-testid={`table-row-${index}`}
                          >
                            <TableCell className="font-mono-data text-sm">{row.pression}</TableCell>
                            <TableCell className="font-mono-data text-sm">{row.debit}</TableCell>
                            <TableCell>
                              <Badge 
                                variant={row.unite === 'lmin' ? 'outline' : 'secondary'}
                                className="font-mono-data text-xs rounded-sm"
                              >
                                {row.uniteLabel}
                              </Badge>
                            </TableCell>
                            <TableCell className="font-mono-data text-sm">{row.rendement}%</TableCell>
                            <TableCell className="text-sm">{row.mode}</TableCell>
                            <TableCell className="font-mono-data text-sm text-right">
                              {formatNumber(row.puissanceTheoriqueW)}
                            </TableCell>
                            <TableCell className="font-mono-data text-sm text-right">
                              {formatNumber(row.puissanceTheoriqueKW, 4)}
                            </TableCell>
                            <TableCell className="font-mono-data text-sm text-right text-[#059669] font-medium">
                              {formatNumber(row.puissanceUtileW)}
                            </TableCell>
                            <TableCell className="font-mono-data text-sm text-right text-[#059669] font-medium">
                              {formatNumber(row.puissanceUtileKW, 4)}
                            </TableCell>
                            <TableCell className="font-mono-data text-sm text-right">
                              {formatNumber(row.energieTheoriqueKWh)}
                            </TableCell>
                            <TableCell className="font-mono-data text-sm text-right text-[#059669] font-medium">
                              {formatNumber(row.energieUtileKWh)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  
                  {/* Légende */}
                  <div className="flex flex-wrap items-center gap-4 mt-4 pt-4 border-t border-[#CBD5E1] text-xs text-[#475569]">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-[#F8FAFC] border border-[#CBD5E1] rounded-sm"></div>
                      <span>L/min</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-[#F1F5F9] border border-[#CBD5E1] rounded-sm"></div>
                      <span>m³/h</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-[#DBEAFE] border-l-2 border-l-[#1E3A8A] border border-[#CBD5E1] rounded-sm"></div>
                      <span>Combinaison sélectionnée</span>
                    </div>
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>

          {/* Pied de page */}
          <footer className="text-center text-xs text-[#475569] py-4">
            <p>
              Calculatrice de potentiel énergétique AEP — Outil d'estimation théorique
            </p>
          </footer>
        </div>
      </div>
    </TooltipProvider>
  );
};

export default EnergyCalculator;
