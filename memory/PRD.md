# PRD - Calculatrice de Potentiel Énergétique AEP

## Problem Statement Original
Créer une application web autonome, moderne, responsive et prête à intégrer sur un site Joomla, pour calculer le potentiel énergétique d'un réseau AEP (Alimentation en Eau Potable) à partir de la pression, du débit, du rendement et d'une durée d'exploitation.

## User Persona
- **Ingénieurs hydrauliques** et bureaux d'études
- **Exploitants de réseaux AEP**
- **Consultants en énergie** recherchant des solutions de micro-hydroélectricité

## Core Requirements
- Sélection pression (1-8 bars)
- Sélection unité de débit (L/min ou m³/h)
- Sélection débit prédéfini selon l'unité
- Sélection rendement (50%, 60%, 70%, 80%)
- Sélection mode durée (journalier, mensuel, annuel)
- Affichage puissance théorique/utile en W et kW
- Affichage énergie théorique/utile en kWh
- Tableau de toutes les combinaisons (80 lignes)
- Export CSV
- Interface industrielle professionnelle

## Formules
- **Débit m³/h**: P(W) = 27.78 × pression(bar) × débit(m³/h)
- **Débit L/min**: P(W) = 1.667 × pression(bar) × débit(L/min)
- **Puissance utile**: P utile = P théorique × rendement
- **Energie**: E(kWh) = P(kW) × durée(h)

## What's Been Implemented (Jan 2026)
- [x] Interface complète avec thème industriel clair
- [x] Slider de pression 1-8 bars avec indicateur visuel
- [x] Sélecteurs de débit avec changement dynamique selon l'unité
- [x] Sélecteur de rendement turbine (50-80%)
- [x] Modes de durée (journalier 24h, mensuel 720h, annuel 8760h)
- [x] Zone de résultats haute visibilité (fond bleu foncé)
- [x] Calculs en temps réel automatiques
- [x] Tableau des 80 combinaisons avec tri et recherche
- [x] Export CSV compatible Excel (encodage UTF-8 avec BOM)
- [x] Bouton Réinitialiser
- [x] Bouton Copier les résultats
- [x] Encart "Hypothèses de calcul" avec notes techniques
- [x] Surbrillance de la combinaison sélectionnée dans le tableau
- [x] Toggle pour masquer/afficher le tableau
- [x] Légende visuelle L/min vs m³/h
- [x] Design responsive mobile/desktop
- [x] Font IBM Plex Sans/Mono (style industriel)

## Architecture
- **Frontend**: React + Tailwind CSS + Shadcn UI
- **Backend**: Non requis (calculs 100% frontend)
- **Database**: Non requis

## P0 Features (Done)
- Tous les paramètres de calcul ✓
- Formules correctes vérifiées ✓
- Tableau des combinaisons ✓
- Export CSV ✓

## P1 Features (Future)
- Export PDF des résultats
- Graphiques de visualisation des combinaisons
- Sauvegarde des configurations utilisateur

## P2 Features (Future)
- Intégration avec des bases de données de réseaux
- Comparaison multi-configurations
- Mode sombre

## Next Action Items
- Intégration dans le site Joomla (copier le build React ou utiliser iframe)
- Personnalisation des couleurs selon la charte graphique du site
- Ajout de graphiques si demandé
