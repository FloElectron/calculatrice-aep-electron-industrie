# Calculatrice de Potentiel Énergétique AEP

## ELECTRON INDUSTRIE - Bureau d'études Industrie Mécanique

Application web pour calculer le potentiel énergétique récupérable d'un réseau d'Alimentation en Eau Potable (AEP).

![Calculatrice AEP](https://customer-assets.emergentagent.com/job_pressure-flow-calc/artifacts/fri9fbwq_ELECTRON%20INDUSTRIE%20PPT.png)

## Fonctionnalités

- **Calcul de pression exploitable** : Pression amont - 3 bars (seuil de service minimal)
- **Plage de pression** : 1 à 12 bars
- **Unités de débit** : L/min ou m³/h avec saisie libre et suggestions
- **Rendements** : 50%, 60%, 70%, 80%
- **Modes de durée** : 1h, 4h, 8h, 12h, Journalier (24h), Mensuel (720h), Annuel (8760h)
- **Calculs** :
  - Puissance théorique et utile (W, kW)
  - Énergie théorique et utile (kWh)
  - Revenus potentiels : Vente EDF (0,04 €/kWh) et Autoconsommation (0,19 €/kWh)
- **Tableau des combinaisons** : Toutes les combinaisons possibles avec tri et recherche
- **Export CSV** : Compatible Excel

## Formules de calcul

```
Pression exploitable = max(Pression amont - 3, 0)

Si débit en m³/h : P(W) = 27,78 × pression exploitable × débit
Si débit en L/min : P(W) = 1,667 × pression exploitable × débit

Puissance utile = Puissance théorique × rendement
Énergie (kWh) = Puissance (kW) × durée (h)
```

## Installation locale

### Prérequis
- Node.js (version 16 ou supérieure)
- Yarn ou npm

### Installation

```bash
# Cloner le repository
git clone <votre-repo>
cd frontend

# Installer les dépendances
yarn install
# ou
npm install

# Lancer en développement
yarn start
# ou
npm start

# Construire pour la production
yarn build
# ou
npm run build
```

## Structure du projet

```
frontend/
├── public/
│   └── index.html          # Page HTML principale
├── src/
│   ├── components/
│   │   ├── aep/
│   │   │   ├── CombinationsTable.jsx  # Tableau des combinaisons
│   │   │   ├── ParametersCard.jsx     # Carte des paramètres
│   │   │   └── ResultsCard.jsx        # Carte des résultats
│   │   ├── ui/                        # Composants UI (Shadcn)
│   │   └── EnergyCalculator.jsx       # Composant principal
│   ├── hooks/
│   │   └── useAEPCalculator.js        # Hook de logique métier
│   ├── lib/
│   │   ├── aep-calculations.js        # Fonctions de calcul
│   │   ├── aep-constants.js           # Constantes (pressions, tarifs, etc.)
│   │   └── utils.js                   # Utilitaires
│   ├── App.js                         # Application principale
│   ├── App.css                        # Styles de l'application
│   ├── index.js                       # Point d'entrée
│   └── index.css                      # Styles globaux (Tailwind)
├── package.json
├── tailwind.config.js
└── craco.config.js
```

## Configuration

### Modifier les constantes

Éditez `src/lib/aep-constants.js` pour modifier :

- `PRESSION_AVAL_MIN` : Seuil de pression aval (défaut: 3 bars)
- `MAX_PRESSURE_BARS` : Pression maximale (défaut: 12 bars)
- `TARIFS` : Tarifs de vente EDF et autoconsommation
- `DEFAULTS` : Valeurs par défaut (pression, débit, rendement, etc.)
- `MODES_DUREE` : Modes de durée disponibles

### Modifier le logo

Remplacez l'URL dans `LOGO_URL` de `src/lib/aep-constants.js`

## Déploiement

### Option 1 : Hébergement statique

Après `yarn build`, le dossier `build/` contient tous les fichiers statiques.
Copiez-les sur n'importe quel serveur web (Apache, Nginx, etc.).

### Option 2 : Intégration WordPress via iframe

```html
<iframe 
  src="https://votre-domaine.com" 
  width="100%" 
  height="1200" 
  frameborder="0"
  style="border: none;">
</iframe>
```

### Option 3 : Netlify / Vercel

```bash
# Netlify
npm install -g netlify-cli
netlify deploy --prod --dir=build

# Vercel
npm install -g vercel
vercel --prod
```

## Technologies utilisées

- **React** 18
- **Tailwind CSS** 3
- **Shadcn/UI** - Composants UI
- **Lucide React** - Icônes
- **Sonner** - Notifications toast

## Licence

Propriété de ELECTRON INDUSTRIE - Bureau d'études Industrie Mécanique

## Contact

Site web : [www.electron-industrie.fr](https://www.electron-industrie.fr)
