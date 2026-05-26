# Guide de démarrage — AutoPièces Tunisie

## Prérequis

- Node.js v18+ ✓ (vous avez v22)
- npm ✓
- PostgreSQL 16 (à installer)

---

## Étape 1 — Installer PostgreSQL

1. Téléchargez : https://www.postgresql.org/download/windows/
2. Version recommandée : **PostgreSQL 16**
3. Pendant l'installation :
   - Cochez : PostgreSQL Server + pgAdmin 4 + Command Line Tools
   - Port : **5432** (par défaut)
   - Mot de passe pour `postgres` : **notez-le bien !**
4. Après installation, redémarrez le PC si demandé

---

## Étape 2 — Créer la base de données

Ouvrez **pgAdmin 4** (installé avec PostgreSQL) :

1. Connectez-vous avec votre mot de passe postgres
2. Clic droit sur "Databases" → "Create" → "Database"
3. Name : **pieces_auto_db**
4. Cliquez "Save"

Ou via la ligne de commande :
```
psql -U postgres -c "CREATE DATABASE pieces_auto_db;"
```

---

## Étape 3 — Configurer l'environnement

Ouvrez le fichier `.env.local` et remplacez `VOTRE_MOT_DE_PASSE` :

```
DATABASE_URL="postgresql://postgres:MON_MOT_DE_PASSE@localhost:5432/pieces_auto_db"
```

Exemple : si votre mot de passe est `admin123` :
```
DATABASE_URL="postgresql://postgres:admin123@localhost:5432/pieces_auto_db"
```

---

## Étape 4 — Initialiser la base de données

Dans le terminal, dans le dossier du projet :

```bash
# Générer le client Prisma
npm run db:generate

# Créer les tables (première fois)
npm run db:push

# Remplir avec les données initiales (véhicules, catégories, produits démo)
npm run db:seed
```

---

## Étape 5 — Lancer le projet

```bash
npm run dev
```

Ouvrez votre navigateur : **http://localhost:3000**

---

## Commandes utiles

| Commande | Description |
|---|---|
| `npm run dev` | Démarrer le serveur de développement |
| `npm run db:studio` | Ouvrir Prisma Studio (interface visuelle de la DB) |
| `npm run db:seed` | Re-remplir la base de données |
| `npm run db:push` | Synchroniser le schéma Prisma avec la DB |
| `npm run build` | Compiler pour la production |

---

## Compte admin par défaut

Après le seed :
- Email : `admin@autopiecestn.com`
- Mot de passe : `admin123`

**Changez ce mot de passe immédiatement !**

---

## Structure du projet

```
src/
  app/              → Pages (App Router Next.js)
    page.tsx        → Accueil
    catalogue/      → Liste produits + fiche produit
    recherche/      → Moteur de recherche véhicule
    panier/         → Panier
    pro/            → Espace professionnel
    contact/        → Contact
    api/            → Routes API backend
  components/
    layout/         → Header, Footer
    product/        → Cartes produit, galerie...
  lib/
    prisma.ts       → Client base de données
    auth.ts         → Configuration authentification
    utils.ts        → Fonctions utilitaires
prisma/
  schema.prisma     → Schéma de la base de données
  seed.ts           → Données initiales
```

---

## Prochaines étapes

1. [ ] Ajouter vos vraies informations dans `.env.local`
2. [ ] Importer votre catalogue produits via `/admin` (import CSV)
3. [ ] Configurer vehiculeapi.tn (clé API)
4. [ ] Configurer Konnect pour le paiement en ligne
5. [ ] Configurer l'envoi d'emails (Resend ou Gmail)
