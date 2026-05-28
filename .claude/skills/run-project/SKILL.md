---
description: Lancer le projet pieces-auto (frontend + backend) et gérer les backups DB
---

# Skill : Lancement et gestion du projet pieces-auto

## Lancement du projet

Toujours lancer les deux serveurs. Ils sont indépendants et peuvent démarrer en parallèle.

### 1. Vérifier la base de données avant tout

```powershell
Set-Location "c:\projets\pieces-auto"
$env:DATABASE_URL="postgresql://postgres:Ff21041985*!@localhost:5432/pieces_auto_db"
npx prisma migrate status
```

Si le schéma est à jour, continuer. Sinon faire un `db:push` ou `db:migrate dev`.

### 2. Lancer le frontend Next.js (port 3000)

```powershell
Set-Location "c:\projets\pieces-auto"
npm run dev
```

Attendre `✔ Ready in Xs` dans les logs. Disponible sur http://localhost:3000

### 3. Lancer le backend NestJS (port 3001)

```powershell
Set-Location "c:\projets\pieces-auto\backend"
npm run start:dev
```

Attendre `Nest application successfully started` + `Backend running on http://localhost:3001`.
Swagger disponible sur http://localhost:3001/docs

### Vérification rapide

```powershell
Invoke-WebRequest -Uri "http://localhost:3000" -UseBasicParsing | Select-Object StatusCode
Invoke-WebRequest -Uri "http://localhost:3001/api/products?limit=1" -UseBasicParsing | Select-Object StatusCode
```

Les deux doivent retourner `200`.

---

## Gestion des données (backup / reset / restore)

### Backup avant toute opération risquée

```powershell
Set-Location "c:\projets\pieces-auto"
npm run db:backup
```

Crée `backups/YYYY-MM-DD_HH-mm/` contenant :
- Un fichier JSON par table (18 modèles)
- Copie complète de `public/images/`

### Reset + reseed (repart du seed)

```powershell
npm run db:reset
```

⚠️ Efface toutes les données et réapplique `prisma/seed.ts`. Les images produits du seed sont incluses.

### Restore depuis le dernier backup

```powershell
npm run db:restore
# ou un backup spécifique :
npm run db:restore 2026-05-28_15-48
```

Restaure la DB ET les images depuis le backup choisi.

### Workflow type en dev

```powershell
npm run db:backup          # sauvegarder l'état actuel
npm run db:reset           # repartir propre si nécessaire
npm run db:restore         # récupérer les données réelles (images comprises)
```

---

## Variables d'environnement

| Fichier | Environnement | Commité ? |
|---|---|---|
| `.env.local` | Dev local (localhost:5432) | Non |
| `.env.production` | Production (AWS RDS) | Non |
| `.env.production.example` | Template prod | Oui |
| `backend/.env` | Dev local backend | Non |
| `backend/.env.production` | Production backend | Non |
| `backend/.env.example` | Template backend | Oui |

## Déploiement vers la production (AWS RDS)

### Première fois : initialiser la base RDS

```powershell
# 1. Remplir .env.production et backend/.env.production avec le vrai mot de passe
# 2. Pousser le schéma Prisma vers RDS
$env:DATABASE_URL="postgresql://postgres:MOT_DE_PASSE@database-2.cluster-c3ya2kequ5o5.eu-north-1.rds.amazonaws.com:5432/pieces_auto_db?sslmode=require"
npx prisma db push --schema=prisma/schema.prisma

# 3. Seeder la base RDS
npx ts-node --project tsconfig.seed.json prisma/seed.ts

# 4. (Optionnel) Migrer les données locales vers RDS
npm run db:backup                          # backup local
$env:DATABASE_URL="postgresql://postgres:MOT_DE_PASSE@..."
npx ts-node --project tsconfig.seed.json scripts/restore.ts
```

### Switcher entre dev et prod

```powershell
# Dev (local)
$env:DATABASE_URL="postgresql://postgres:Ff21041985*!@localhost:5432/pieces_auto_db"

# Prod (RDS)
$env:DATABASE_URL="postgresql://postgres:MOT_DE_PASSE@database-2.cluster-c3ya2kequ5o5.eu-north-1.rds.amazonaws.com:5432/pieces_auto_db?sslmode=require"
```

## Notes importantes

- Les backups sont dans `/backups/` (ignoré par git, local uniquement)
- Le seed (`prisma/seed.ts`) inclut les images produits — `db:reset` les restaure aussi
- Le script `scripts/fix-product-images.ts` permet de réassigner les images sans reset
- RDS host prod : `database-2.cluster-c3ya2kequ5o5.eu-north-1.rds.amazonaws.com` (eu-north-1)
