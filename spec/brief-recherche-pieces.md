# Brief — Module de recherche de pièces auto

> **Projet** : Site e-commerce pièces de rechange — Marché Tunisie
> **Module** : Recherche de pièces par identification véhicule
> **Stack** : React / Next.js — Design system existant
> **Cibles** : Particuliers + Garagistes (compte pro)
> **Device** : Responsive équilibré (mobile & desktop)

---

## Contexte

Le site e-commerce est en cours de construction sur une base React / Next.js avec un design system déjà en place. Ce brief concerne l'ajout du module central de recherche de pièces détachées, qui permet à l'utilisateur d'identifier son véhicule puis de naviguer dans un catalogue de pièces compatibles. Le marché cible est la Tunisie, avec des véhicules particuliers (VP) et utilitaires légers (VUL). Deux profils utilisateurs coexistent : le particulier et le garagiste professionnel.

---

## Périmètre fonctionnel

### 1. Identification du véhicule

Le module propose **3 méthodes d'identification**, accessibles via des onglets ou un sélecteur :

#### 1.1 — Recherche par immatriculation tunisienne

- Champ de saisie unique acceptant le format tunisien (ex : `123 TU 4567`)
- Validation côté client du format avant appel API
- L'API interne retourne : **marque, modèle, année, motorisation (cylindrée + carburant), type de carrosserie**
- Écran de confirmation obligatoire : l'utilisateur voit la fiche véhicule et **doit valider** avant d'accéder au catalogue
- Si la motorisation est ambiguë (plusieurs variantes pour un même modèle/année), proposer un sélecteur de précision

#### 1.2 — Recherche par numéro VIN

- Champ de saisie pour les 17 caractères du VIN
- Validation du format (alphanumériue, 17 chars, exclusion de I/O/Q)
- Même écran de confirmation que pour l'immatriculation
- Le VIN étant plus précis, l'identification motorisation doit être directe sans ambiguïté

#### 1.3 — Sélection manuelle en cascade

- Étape 1 : Marque (liste déroulante avec recherche / autocomplete)
- Étape 2 : Modèle (filtré par marque sélectionnée)
- Étape 3 : Année / génération
- Étape 4 : Motorisation / cylindrée / carburant
- Chaque étape ne s'affiche qu'après validation de la précédente
- Possibilité de revenir en arrière sans perdre les sélections

#### 1.4 — Fallback intelligent

Si la recherche par immatriculation ne retourne aucun résultat :

1. Afficher un message clair : « Véhicule non trouvé dans notre base »
2. Proposer **deux alternatives côte à côte** :
   - « Essayer avec le numéro VIN » (lien vers l'onglet VIN)
   - « Sélectionner manuellement » (lien vers la cascade)
3. Ne jamais laisser l'utilisateur dans une impasse

---

### 2. Espace « Mon garage » (utilisateur connecté)

- Accessible uniquement aux utilisateurs ayant un compte
- Permet de **sauvegarder un ou plusieurs véhicules**
- Chaque véhicule sauvegardé affiche : marque, modèle, année, motorisation
- Un véhicule peut être défini comme **véhicule principal** (pré-sélectionné à la prochaine visite)
- Le garagiste (compte pro) peut sauvegarder **les véhicules de ses clients** avec un libellé personnalisé (ex : « Clio 3 — M. Ben Ali »)
- Depuis le garage, un clic sur un véhicule redirige directement vers le catalogue filtré

---

### 3. Catalogue et navigation pièces (mixte)

Le catalogue combine **navigation par catégories arborescentes** et **recherche libre** :

#### 3.1 — Navigation par catégories

- Arborescence à 3 niveaux : Famille → Sous-famille → Type de pièce
  - Exemple : Freinage → Disques de frein → Disques avant
- Affichage sous forme de grille d'icônes (niveau 1) puis liste (niveaux 2-3)
- Toutes les catégories affichées sont **filtrées par le véhicule sélectionné** (ne montrer que les pièces compatibles)

#### 3.2 — Recherche libre

- Barre de recherche toujours visible en haut du catalogue
- Recherche par : nom de pièce, référence OEM, référence constructeur
- Autocomplete avec suggestions en temps réel
- Les résultats sont automatiquement filtrés par le véhicule actif
- Si aucun véhicule n'est sélectionné, afficher un bandeau d'alerte invitant à identifier son véhicule d'abord

---

### 4. Page résultats et filtres

#### 4.1 — Affichage des résultats

- Liste de produits avec : photo, nom, marque de la pièce, référence, prix, disponibilité stock
- Tri par défaut : pertinence (puis prix croissant en secondaire)
- Options de tri : prix croissant/décroissant, popularité, disponibilité

#### 4.2 — Filtres latéraux (desktop) / bottom sheet (mobile)

Filtres prioritaires dans cet ordre :

1. **Prix** — Slider avec min/max + champs de saisie
2. **Marque de la pièce** — Checkboxes (Bosch, Valeo, SKF, etc.) avec compteurs
3. **Origine / adaptable** — Filtre binaire : pièce d'origine (OEM) vs pièce adaptable (aftermarket)
4. **Disponibilité en stock** — Toggle « En stock uniquement »

- Les filtres se cumulent (ET logique)
- Compteur de résultats mis à jour en temps réel à chaque filtre activé
- Bouton « Réinitialiser les filtres »

---

### 5. Différenciation pro / particulier

Le garagiste connecté avec un **compte professionnel** bénéficie de :

- **Affichage du prix pro** en plus du prix public (ou à la place, selon la config back-office)
- **Remises volume** visibles sur la fiche produit (ex : « -10% à partir de 5 unités »)
- Badge « PRO » visible sur son interface pour confirmer son statut
- Le parcours de recherche reste identique — seule la couche prix/affichage change

---

## Règles UX clés

- **Véhicule toujours visible** : une fois identifié, le véhicule sélectionné est affiché dans un bandeau persistant (sticky) avec la possibilité de changer de véhicule à tout moment
- **Zéro impasse** : chaque écran sans résultat propose une action alternative
- **Confirmation explicite** : après identification par plaque ou VIN, l'utilisateur confirme que c'est bien son véhicule
- **Compatibilité garantie** : afficher un badge « Compatible avec votre [Marque Modèle] » sur chaque fiche produit dans les résultats
- **Performance** : la recherche par immatriculation doit retourner un résultat en moins de 2 secondes perçues (skeleton loading)

---

## Décisions d'architecture (arrêtées avant développement)

### Schéma Prisma — modifications requises

**1. Nouveau modèle `VehicleEngine`**
```prisma
model VehicleEngine {
  id           String   @id @default(cuid())
  yearId       String
  code         String   // ex: "1.6 HDi 110", "K9K"
  displacement Int?     // en cc — ex: 1598
  fuel         String   // "Diesel" | "Essence" | "Hybride" | "Électrique" | "GPL"
  power        Int?     // en CV
  kw           Int?     // en kW
  gearbox      String?  // "Manuelle" | "Automatique"

  year   VehicleYear @relation(fields: [yearId], references: [id], onDelete: Cascade)
  @@unique([yearId, code])
  @@map("vehicle_engines")
}
```
Objectif : la cascade manuelle a 4 niveaux (Marque → Modèle → Année → Motorisation).
`VehicleCompatibility.engine` (champ texte libre existant) peut rester pour la rétro-compatibilité.

**2. Champ `origin` sur `Product`**
```prisma
origin  String?  // "OEM" | "AFTERMARKET" — null = non renseigné
```
Alimente le filtre "Pièce d'origine / Adaptable".

**3. Champs sur `SavedVehicle`**
```prisma
isDefault  Boolean  @default(false)  // véhicule principal pré-sélectionné
label      String?                   // libellé libre pro: "Clio — M. Ben Ali"
engineId   String?                   // référence à VehicleEngine
```

---

### Gestion de l'état véhicule

- **Mécanisme** : `VehicleContext` (React Context natif) + `localStorage`
- **Clé storage** : `taxi86_selected_vehicle`
- **Forme stockée** :
```json
{
  "makeId": "...", "makeName": "Peugeot",
  "modelId": "...", "modelName": "308",
  "year": 2012,
  "engineId": "...", "engineLabel": "1.6 HDi 112",
  "source": "manual" | "plate" | "vin"
}
```
- Accessible dans tous les composants via `useVehicle()`
- Réinitialisable par bouton "Changer de véhicule"

---

### Bandeau sticky véhicule

- Composant `VehicleBanner` — barre jaune sous le header
- Visible **uniquement sur** `/recherche`, `/pieces/*`, `/catalogue`
- Affiche : icône voiture + "Peugeot 308 · 1.6 HDi · 2012" + lien "Changer"
- Si aucun véhicule : bandeau gris "Identifiez votre véhicule pour voir les pièces compatibles"

---

### Internationalisation

- **Phase actuelle** : structure RTL-ready uniquement
- Utiliser `ms-` / `me-` / `ps-` / `pe-` (Tailwind logical properties) à la place de `ml-`/`mr-`/`pl-`/`pr-`
- Attribut `data-direction="ltr"` sur les conteneurs racine — prévu pour bascule RTL future
- Aucune traduction arabe pour l'instant

---

## Sources de données

- **BDD interne** : catalogue produits et compatibilités véhicule (existant, à connecter)
- **API immatriculation tunisienne** : à intégrer ou à construire — source de données à définir ultérieurement
- **Référentiel véhicules** : base marques/modèles/années/motorisations pour la cascade manuelle

---

## Hors périmètre (pour ce module)

- Panier et tunnel de commande
- Paiement en ligne
- Gestion des avis produits
- Livraison et suivi de commande
- Intégration TecDoc ou APIs fournisseurs externes (prévu en phase ultérieure)
- Module de devis pour les professionnels

---

## Structure des pages

```
/ (home)
├── /recherche
│   ├── Onglet immatriculation
│   ├── Onglet VIN
│   └── Onglet sélection manuelle
├── /vehicule/confirmation (après identification)
├── /pieces/[vehicule-slug]
│   ├── Navigation catégories
│   └── Résultats + filtres
├── /piece/[reference] (fiche produit — hors scope détaillé)
└── /mon-garage (connecté uniquement)
```

---

## Notes techniques pour le développement

- Composants React isolés et réutilisables, intégrés au design system existant
- État véhicule géré via un context React global (ou Zustand/Jotai) persisté en session
- Les appels API d'identification véhicule doivent être débrayables (feature flag) tant que l'API immatriculation n'est pas finalisée
- Prévoir des mocks/stubs pour les données véhicule en phase de développement
- Internationalisation : français + arabe (RTL) à prévoir dans la structure des composants
