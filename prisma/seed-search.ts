import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function upsertCat(slug: string, name: string, parentSlug?: string, order = 0) {
  const parent = parentSlug
    ? await prisma.category.findUnique({ where: { slug: parentSlug } })
    : null
  return prisma.category.upsert({
    where: { slug },
    update: {},
    create: { slug, name, parentId: parent?.id ?? null, sortOrder: order },
  })
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('🔍 Seed-search — données mock module véhicule...')

  // ═══════════════════════════════════════════════════════════════════
  // 1. UTILISATEURS DE TEST
  // ═══════════════════════════════════════════════════════════════════

  const proHash = await bcrypt.hash('pro123', 10)
  const proUser = await prisma.user.upsert({
    where: { email: 'pro@test.com' },
    update: {},
    create: {
      email: 'pro@test.com',
      name: 'Garage Ben Ali',
      passwordHash: proHash,
      role: 'PRO',
      companyName: 'Garage Ben Ali Auto',
      isProValidated: true,
    },
  })

  const clientHash = await bcrypt.hash('client123', 10)
  const clientUser = await prisma.user.upsert({
    where: { email: 'client@test.com' },
    update: {},
    create: {
      email: 'client@test.com',
      name: 'Mohamed Trabelsi',
      passwordHash: clientHash,
      role: 'CLIENT',
    },
  })

  console.log('✅ Utilisateurs test créés : pro@test.com / client@test.com')

  // ═══════════════════════════════════════════════════════════════════
  // 2. SOUS-CATÉGORIES (niveaux 2 et 3)
  // ═══════════════════════════════════════════════════════════════════

  // — Freinage L2
  await upsertCat('plaquettes-frein',    'Plaquettes de frein',   'freinage', 1)
  await upsertCat('disques-frein',       'Disques de frein',      'freinage', 2)
  await upsertCat('tambours-machoires',  'Tambours et mâchoires', 'freinage', 3)
  await upsertCat('liquides-frein',      'Liquides de frein',     'freinage', 4)
  // — Freinage L3
  await upsertCat('plaquettes-avant',   'Plaquettes avant',   'plaquettes-frein', 1)
  await upsertCat('plaquettes-arriere', 'Plaquettes arrière',  'plaquettes-frein', 2)
  await upsertCat('disques-avant',      'Disques avant',      'disques-frein',    1)
  await upsertCat('disques-arriere',    'Disques arrière',     'disques-frein',    2)
  await upsertCat('machoires-arriere',  'Mâchoires arrière',  'tambours-machoires', 1)

  // — Moteur L2
  await upsertCat('distribution',    'Distribution',    'moteur', 1)
  await upsertCat('joints-moteur',   'Joints moteur',   'moteur', 2)
  await upsertCat('bougies',         'Bougies',         'moteur', 3)
  await upsertCat('pompes-moteur',   'Pompes moteur',   'moteur', 4)
  // — Moteur L3
  await upsertCat('courroies-distribution', 'Courroies de distribution', 'distribution', 1)
  await upsertCat('kits-distribution',      'Kits distribution',         'distribution', 2)
  await upsertCat('galets-tendeurs',        'Galets et tendeurs',        'distribution', 3)
  await upsertCat('bougies-allumage',       'Bougies d\'allumage',       'bougies', 1)
  await upsertCat('bougies-prechauffage',   'Bougies de préchauffage',   'bougies', 2)
  await upsertCat('joints-culasse',         'Joints de culasse',         'joints-moteur', 1)
  await upsertCat('joints-spi',             'Joints spi',                'joints-moteur', 2)

  // — Filtres L2
  await upsertCat('filtres-huile',     'Filtres à huile',  'filtres', 1)
  await upsertCat('filtres-air',       'Filtres à air',    'filtres', 2)
  await upsertCat('filtres-habitacle', 'Filtres habitacle','filtres', 3)
  await upsertCat('filtres-carburant', 'Filtres carburant','filtres', 4)

  // — Suspension L2
  await upsertCat('amortisseurs',        'Amortisseurs',            'suspension', 1)
  await upsertCat('rotules-silentblocs', 'Rotules et silentblocs',  'suspension', 2)
  await upsertCat('ressorts',            'Ressorts',                'suspension', 3)
  // — Suspension L3
  await upsertCat('amortisseurs-avant',   'Amortisseurs avant',  'amortisseurs', 1)
  await upsertCat('amortisseurs-arriere', 'Amortisseurs arrière', 'amortisseurs', 2)
  await upsertCat('rotules-direction',    'Rotules de direction', 'rotules-silentblocs', 1)
  await upsertCat('silent-blocs',         'Silent blocs',         'rotules-silentblocs', 2)

  // — Transmission L2
  await upsertCat('embrayage',    'Embrayage',          'transmission', 1)
  await upsertCat('roulements',   'Roulements de roue', 'transmission', 2)
  await upsertCat('demi-arbres',  'Demi-arbres',        'transmission', 3)
  await upsertCat('soufflets',    'Soufflets',          'transmission', 4)
  // — Transmission L3
  await upsertCat('kits-embrayage',     'Kits embrayage',   'embrayage',  1)
  await upsertCat('roulements-avant',   'Roulements avant', 'roulements', 1)
  await upsertCat('roulements-arriere', 'Roulements arrière','roulements', 2)

  // — Électricité L2
  await upsertCat('demarreurs-alternateurs', 'Démarreurs et alternateurs', 'electricite', 1)
  await upsertCat('batteries-auto',          'Batteries',                  'electricite', 2)
  await upsertCat('capteurs-sondes',         'Capteurs et sondes',         'electricite', 3)
  await upsertCat('bobines',                 'Bobines d\'allumage',        'electricite', 4)
  // — Électricité L3
  await upsertCat('alternateurs',   'Alternateurs',    'demarreurs-alternateurs', 1)
  await upsertCat('demarreurs',     'Démarreurs',      'demarreurs-alternateurs', 2)
  await upsertCat('capteurs-abs',   'Capteurs ABS',    'capteurs-sondes', 1)
  await upsertCat('sondes-lambda',  'Sondes lambda',   'capteurs-sondes', 2)

  // — Refroidissement L2
  await upsertCat('radiateurs-eau', 'Radiateurs eau',  'refroidissement', 1)
  await upsertCat('pompes-eau',     'Pompes à eau',    'refroidissement', 2)
  await upsertCat('thermostats',    'Thermostats',     'refroidissement', 3)
  await upsertCat('vases-expansion','Vases d\'expansion','refroidissement', 4)

  // — Échappement L2
  await upsertCat('silencieux',  'Silencieux',          'echappement', 1)
  await upsertCat('catalyseurs', 'Catalyseurs',         'echappement', 2)
  await upsertCat('fap',         'FAP / Filtres à particules', 'echappement', 3)
  await upsertCat('collecteurs', 'Collecteurs',         'echappement', 4)

  console.log('✅ Sous-catégories créées (niveaux 2 et 3)')

  // ═══════════════════════════════════════════════════════════════════
  // 3. VEHICLE ENGINES
  // ═══════════════════════════════════════════════════════════════════

  // Charger toute la hiérarchie en mémoire pour les lookups
  const allYears = await prisma.vehicleYear.findMany({
    include: { model: { include: { make: true } } },
  })
  const yearMap = new Map<string, string>() // "Make|Model|Year" -> yearId
  for (const y of allYears) {
    yearMap.set(`${y.model.make.name}|${y.model.name}|${y.year}`, y.id)
  }

  type EngineSpec = {
    code: string
    fuel: 'Essence' | 'Diesel' | 'Hybride' | 'GPL'
    displacement?: number
    power?: number
    kw?: number
    gearbox?: string
  }

  const engineData: { make: string; model: string; years: number[]; engines: EngineSpec[] }[] = [
    {
      make: 'Peugeot', model: '307',
      years: [2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008],
      engines: [
        { code: '1.4 8V 75',      fuel: 'Essence', displacement: 1360, power: 75,  kw: 55  },
        { code: '1.6 16V 110',    fuel: 'Essence', displacement: 1587, power: 110, kw: 81  },
        { code: '2.0 16V 140',    fuel: 'Essence', displacement: 1997, power: 140, kw: 103 },
        { code: '1.6 HDi 90',     fuel: 'Diesel',  displacement: 1560, power: 90,  kw: 66  },
        { code: '2.0 HDi 90',     fuel: 'Diesel',  displacement: 1997, power: 90,  kw: 66  },
        { code: '2.0 HDi 110',    fuel: 'Diesel',  displacement: 1997, power: 110, kw: 81  },
        { code: '2.0 HDi 136',    fuel: 'Diesel',  displacement: 1997, power: 136, kw: 100 },
      ],
    },
    {
      make: 'Peugeot', model: '206',
      years: [2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008],
      engines: [
        { code: '1.1 8V 60',   fuel: 'Essence', displacement: 1124, power: 60,  kw: 44 },
        { code: '1.4 8V 75',   fuel: 'Essence', displacement: 1360, power: 75,  kw: 55 },
        { code: '1.6 16V 110', fuel: 'Essence', displacement: 1587, power: 110, kw: 81 },
        { code: '1.4 HDi 70',  fuel: 'Diesel',  displacement: 1398, power: 70,  kw: 51 },
        { code: '1.6 HDi 109', fuel: 'Diesel',  displacement: 1560, power: 109, kw: 80 },
        { code: '2.0 HDi 90',  fuel: 'Diesel',  displacement: 1997, power: 90,  kw: 66 },
      ],
    },
    {
      make: 'Peugeot', model: '308',
      years: [2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016],
      engines: [
        { code: '1.4 VTi 95',  fuel: 'Essence', displacement: 1360, power: 95,  kw: 70 },
        { code: '1.6 VTi 120', fuel: 'Essence', displacement: 1587, power: 120, kw: 88 },
        { code: '2.0 16V 143', fuel: 'Essence', displacement: 1997, power: 143, kw: 105 },
        { code: '1.6 HDi 90',  fuel: 'Diesel',  displacement: 1560, power: 90,  kw: 66 },
        { code: '1.6 HDi 112', fuel: 'Diesel',  displacement: 1560, power: 112, kw: 82 },
        { code: '2.0 HDi 136', fuel: 'Diesel',  displacement: 1997, power: 136, kw: 100 },
      ],
    },
    {
      make: 'Renault', model: 'Clio III',
      years: [2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012],
      engines: [
        { code: '1.2 16V 75',  fuel: 'Essence', displacement: 1149, power: 75,  kw: 55 },
        { code: '1.4 16V 98',  fuel: 'Essence', displacement: 1390, power: 98,  kw: 72 },
        { code: '1.6 16V 110', fuel: 'Essence', displacement: 1598, power: 110, kw: 81 },
        { code: '1.5 dCi 70',  fuel: 'Diesel',  displacement: 1461, power: 70,  kw: 51 },
        { code: '1.5 dCi 85',  fuel: 'Diesel',  displacement: 1461, power: 85,  kw: 63 },
        { code: '1.5 dCi 106', fuel: 'Diesel',  displacement: 1461, power: 106, kw: 78 },
      ],
    },
    {
      make: 'Renault', model: 'Megane II',
      years: [2002, 2003, 2004, 2005, 2006, 2007, 2008],
      engines: [
        { code: '1.4 16V 98',  fuel: 'Essence', displacement: 1390, power: 98,  kw: 72 },
        { code: '1.6 16V 115', fuel: 'Essence', displacement: 1598, power: 115, kw: 85 },
        { code: '2.0 16V 135', fuel: 'Essence', displacement: 1998, power: 135, kw: 99 },
        { code: '1.5 dCi 80',  fuel: 'Diesel',  displacement: 1461, power: 80,  kw: 59 },
        { code: '1.5 dCi 100', fuel: 'Diesel',  displacement: 1461, power: 100, kw: 74 },
        { code: '1.9 dCi 120', fuel: 'Diesel',  displacement: 1870, power: 120, kw: 88 },
      ],
    },
    {
      make: 'Renault', model: 'Logan',
      years: [2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012],
      engines: [
        { code: '1.4 MPI 75',  fuel: 'Essence', displacement: 1390, power: 75, kw: 55 },
        { code: '1.6 MPI 87',  fuel: 'Essence', displacement: 1598, power: 87, kw: 64 },
        { code: '1.5 dCi 70',  fuel: 'Diesel',  displacement: 1461, power: 70, kw: 51 },
        { code: '1.5 dCi 85',  fuel: 'Diesel',  displacement: 1461, power: 85, kw: 63 },
      ],
    },
    {
      make: 'Volkswagen', model: 'Golf IV',
      years: [1997, 1998, 1999, 2000, 2001, 2002, 2003, 2004],
      engines: [
        { code: '1.4 16V 75',   fuel: 'Essence', displacement: 1390, power: 75,  kw: 55 },
        { code: '1.6 16V 105',  fuel: 'Essence', displacement: 1598, power: 105, kw: 77 },
        { code: '2.0 8V 115',   fuel: 'Essence', displacement: 1984, power: 115, kw: 85 },
        { code: '1.9 TDI 90',   fuel: 'Diesel',  displacement: 1896, power: 90,  kw: 66 },
        { code: '1.9 TDI 110',  fuel: 'Diesel',  displacement: 1896, power: 110, kw: 81 },
        { code: '1.9 TDI 130',  fuel: 'Diesel',  displacement: 1896, power: 130, kw: 96 },
      ],
    },
    {
      make: 'Volkswagen', model: 'Golf V',
      years: [2003, 2004, 2005, 2006, 2007, 2008, 2009],
      engines: [
        { code: '1.4 16V 75',  fuel: 'Essence', displacement: 1390, power: 75,  kw: 55 },
        { code: '1.6 FSI 115', fuel: 'Essence', displacement: 1598, power: 115, kw: 85 },
        { code: '2.0 FSI 150', fuel: 'Essence', displacement: 1984, power: 150, kw: 110 },
        { code: '1.9 TDI 105', fuel: 'Diesel',  displacement: 1896, power: 105, kw: 77 },
        { code: '2.0 TDI 140', fuel: 'Diesel',  displacement: 1968, power: 140, kw: 103 },
      ],
    },
    {
      make: 'Dacia', model: 'Logan I',
      years: [2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012],
      engines: [
        { code: '1.4 MPI 75',  fuel: 'Essence', displacement: 1390, power: 75, kw: 55 },
        { code: '1.6 MPI 90',  fuel: 'Essence', displacement: 1598, power: 90, kw: 66 },
        { code: '1.5 dCi 70',  fuel: 'Diesel',  displacement: 1461, power: 70, kw: 51 },
        { code: '1.5 dCi 85',  fuel: 'Diesel',  displacement: 1461, power: 85, kw: 63 },
      ],
    },
    {
      make: 'Toyota', model: 'Yaris',
      years: [1999, 2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008],
      engines: [
        { code: '1.0 VVT-i 65',  fuel: 'Essence', displacement: 998,  power: 65, kw: 48 },
        { code: '1.3 VVT-i 87',  fuel: 'Essence', displacement: 1298, power: 87, kw: 64 },
        { code: '1.4 D-4D 75',   fuel: 'Diesel',  displacement: 1364, power: 75, kw: 55 },
      ],
    },
    {
      make: 'Toyota', model: 'Corolla',
      years: [2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010],
      engines: [
        { code: '1.4 VVT-i 97',  fuel: 'Essence', displacement: 1398, power: 97,  kw: 71 },
        { code: '1.6 VVT-i 110', fuel: 'Essence', displacement: 1598, power: 110, kw: 81 },
        { code: '1.8 VVT-i 136', fuel: 'Essence', displacement: 1794, power: 136, kw: 100 },
        { code: '2.0 D-4D 90',   fuel: 'Diesel',  displacement: 1995, power: 90,  kw: 66 },
      ],
    },
    {
      make: 'Hyundai', model: 'i30',
      years: [2007, 2008, 2009, 2010, 2011, 2012],
      engines: [
        { code: '1.4 97',      fuel: 'Essence', displacement: 1396, power: 97,  kw: 71 },
        { code: '1.6 122',     fuel: 'Essence', displacement: 1591, power: 122, kw: 90 },
        { code: '1.6 CRDi 90', fuel: 'Diesel',  displacement: 1582, power: 90,  kw: 66 },
        { code: '1.6 CRDi 115',fuel: 'Diesel',  displacement: 1582, power: 115, kw: 85 },
        { code: '2.0 CRDi 140',fuel: 'Diesel',  displacement: 1991, power: 140, kw: 103 },
      ],
    },
    {
      make: 'Citroën', model: 'C3 I',
      years: [2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009],
      engines: [
        { code: '1.1 8V 60',   fuel: 'Essence', displacement: 1124, power: 60, kw: 44 },
        { code: '1.4 8V 75',   fuel: 'Essence', displacement: 1360, power: 75, kw: 55 },
        { code: '1.6 16V 110', fuel: 'Essence', displacement: 1587, power: 110, kw: 81 },
        { code: '1.4 HDi 70',  fuel: 'Diesel',  displacement: 1398, power: 70, kw: 51 },
        { code: '1.6 HDi 92',  fuel: 'Diesel',  displacement: 1560, power: 92, kw: 68 },
      ],
    },
  ]

  let enginesCreated = 0
  for (const vd of engineData) {
    for (const year of vd.years) {
      const yearId = yearMap.get(`${vd.make}|${vd.model}|${year}`)
      if (!yearId) continue
      for (const eng of vd.engines) {
        await prisma.vehicleEngine.upsert({
          where: { yearId_code: { yearId, code: eng.code } },
          update: {},
          create: { yearId, ...eng },
        })
        enginesCreated++
      }
    }
  }

  console.log(`✅ ${enginesCreated} motorisations VehicleEngine créées`)

  // ═══════════════════════════════════════════════════════════════════
  // 4. VEHICLE COMPATIBILITY
  // ═══════════════════════════════════════════════════════════════════

  type Compat = { make: string; model: string; yearFrom?: number; yearTo?: number; engine?: string }

  const compatData: { slug: string; compatibilities: Compat[] }[] = [
    // ─── Freinage ──────────────────────────────────────────────────
    {
      slug: 'plaquettes-frein-avant-peugeot-307-bosch',
      compatibilities: [
        { make: 'Peugeot', model: '307', yearFrom: 2001, yearTo: 2008 },
      ],
    },
    {
      slug: 'plaquettes-frein-avant-renault-clio-brembo',
      compatibilities: [
        { make: 'Renault', model: 'Clio III', yearFrom: 2005, yearTo: 2012 },
      ],
    },
    {
      slug: 'plaquettes-frein-arriere-vw-golf-iv-bosch',
      compatibilities: [
        { make: 'Volkswagen', model: 'Golf IV',  yearFrom: 1997, yearTo: 2004 },
        { make: 'Volkswagen', model: 'Polo IV',  yearFrom: 2001, yearTo: 2008 },
        { make: 'Seat',       model: 'Ibiza III',yearFrom: 2002, yearTo: 2008 },
      ],
    },
    {
      slug: 'disque-frein-avant-renault-megane-ii-brembo',
      compatibilities: [
        { make: 'Renault', model: 'Megane II',  yearFrom: 2002, yearTo: 2008 },
        { make: 'Renault', model: 'Scenic II',  yearFrom: 2003, yearTo: 2009 },
      ],
    },
    {
      slug: 'disque-frein-avant-peugeot-206-bosch',
      compatibilities: [
        { make: 'Peugeot', model: '206', yearFrom: 2000, yearTo: 2008 },
      ],
    },
    {
      slug: 'kit-freins-arriere-dacia-logan',
      compatibilities: [
        { make: 'Dacia',   model: 'Logan I',    yearFrom: 2004, yearTo: 2012 },
        { make: 'Dacia',   model: 'Sandero I',  yearFrom: 2008, yearTo: 2012 },
        { make: 'Renault', model: 'Logan',      yearFrom: 2004, yearTo: 2012 },
        { make: 'Renault', model: 'Sandero',    yearFrom: 2008, yearTo: 2015 },
      ],
    },
    {
      slug: 'plaquettes-frein-avant-toyota-yaris-brembo',
      compatibilities: [
        { make: 'Toyota', model: 'Yaris', yearFrom: 2005, yearTo: 2014 },
      ],
    },
    {
      slug: 'disque-frein-avant-hyundai-i30-bosch',
      compatibilities: [
        { make: 'Hyundai', model: 'i30',   yearFrom: 2007, yearTo: 2012 },
        { make: 'Kia',     model: 'Ceed',  yearFrom: 2006, yearTo: 2012 },
      ],
    },
    {
      slug: 'cylindre-roue-arriere-peugeot-206-bosch',
      compatibilities: [
        { make: 'Peugeot', model: '206', yearFrom: 2001, yearTo: 2008 },
      ],
    },

    // ─── Filtres ───────────────────────────────────────────────────
    {
      slug: 'filtre-huile-renault-clio-megane-mann',
      compatibilities: [
        { make: 'Renault', model: 'Clio II',    yearFrom: 1998, yearTo: 2005 },
        { make: 'Renault', model: 'Clio III',   yearFrom: 2005, yearTo: 2012 },
        { make: 'Renault', model: 'Megane II',  yearFrom: 2002, yearTo: 2008 },
        { make: 'Renault', model: 'Megane III', yearFrom: 2008, yearTo: 2015 },
        { make: 'Renault', model: 'Logan',      yearFrom: 2004, yearTo: 2012 },
        { make: 'Dacia',   model: 'Logan I',    yearFrom: 2004, yearTo: 2012 },
      ],
    },
    {
      slug: 'filtre-air-peugeot-206-207-mann',
      compatibilities: [
        { make: 'Peugeot', model: '206', yearFrom: 2000, yearTo: 2008 },
        { make: 'Peugeot', model: '207', yearFrom: 2006, yearTo: 2012 },
      ],
    },
    {
      slug: 'filtre-habitacle-vw-golf-v-mann',
      compatibilities: [
        { make: 'Volkswagen', model: 'Golf V',   yearFrom: 2003, yearTo: 2009 },
        { make: 'Volkswagen', model: 'Passat B6',yearFrom: 2005, yearTo: 2010 },
      ],
    },
    {
      slug: 'filtre-carburant-diesel-renault-megane-bosch',
      compatibilities: [
        { make: 'Renault', model: 'Megane II',  yearFrom: 2002, yearTo: 2008, engine: 'Diesel' },
        { make: 'Renault', model: 'Megane III', yearFrom: 2008, yearTo: 2015, engine: 'Diesel' },
      ],
    },
    {
      slug: 'filtre-air-toyota-yaris-mann',
      compatibilities: [
        { make: 'Toyota', model: 'Yaris', yearFrom: 1999, yearTo: 2014 },
      ],
    },
    {
      slug: 'filtre-huile-vw-golf-iv-mann',
      compatibilities: [
        { make: 'Volkswagen', model: 'Golf IV', yearFrom: 1997, yearTo: 2004, engine: '1.9 TDI' },
        { make: 'Volkswagen', model: 'Polo IV', yearFrom: 2001, yearTo: 2008, engine: '1.9 TDI' },
      ],
    },
    {
      slug: 'filtre-habitacle-hyundai-i20-mann',
      compatibilities: [
        { make: 'Hyundai', model: 'i20',  yearFrom: 2008, yearTo: 2014 },
        { make: 'Hyundai', model: 'i30',  yearFrom: 2007, yearTo: 2012 },
        { make: 'Kia',     model: 'Rio',  yearFrom: 2005, yearTo: 2011 },
        { make: 'Kia',     model: 'Ceed', yearFrom: 2006, yearTo: 2012 },
      ],
    },
    {
      slug: 'filtre-carburant-peugeot-307-bosch',
      compatibilities: [
        { make: 'Peugeot', model: '307', yearFrom: 2001, yearTo: 2008, engine: 'HDi' },
        { make: 'Peugeot', model: '308', yearFrom: 2007, yearTo: 2016, engine: 'HDi' },
        { make: 'Citroën', model: 'C4 I',yearFrom: 2004, yearTo: 2010, engine: 'HDi' },
      ],
    },
    {
      slug: 'filtre-air-hyundai-elantra-mann',
      compatibilities: [
        { make: 'Hyundai', model: 'Elantra', yearFrom: 2000, yearTo: 2010 },
        { make: 'Hyundai', model: 'Accent',  yearFrom: 2000, yearTo: 2010 },
      ],
    },
    {
      slug: 'filtre-huile-toyota-corolla-mann',
      compatibilities: [
        { make: 'Toyota', model: 'Corolla', yearFrom: 2000, yearTo: 2010 },
        { make: 'Toyota', model: 'Yaris',   yearFrom: 1999, yearTo: 2008 },
        { make: 'Toyota', model: 'Avensis', yearFrom: 2003, yearTo: 2011 },
      ],
    },

    // ─── Moteur ────────────────────────────────────────────────────
    {
      slug: 'joint-culasse-peugeot-206-14-mahle',
      compatibilities: [
        { make: 'Peugeot', model: '206',   yearFrom: 2000, yearTo: 2008, engine: '1.4 8V 75' },
        { make: 'Peugeot', model: '207',   yearFrom: 2006, yearTo: 2012, engine: '1.4 8V' },
        { make: 'Citroën', model: 'C3 I',  yearFrom: 2002, yearTo: 2009, engine: '1.4 8V 75' },
      ],
    },
    {
      slug: 'courroie-distribution-renault-clio-15dci-gates',
      compatibilities: [
        { make: 'Renault', model: 'Clio III',  yearFrom: 2005, yearTo: 2012, engine: '1.5 dCi' },
        { make: 'Renault', model: 'Megane II', yearFrom: 2002, yearTo: 2008, engine: '1.5 dCi' },
        { make: 'Renault', model: 'Logan',     yearFrom: 2004, yearTo: 2012, engine: '1.5 dCi' },
        { make: 'Dacia',   model: 'Logan I',   yearFrom: 2004, yearTo: 2012, engine: '1.5 dCi' },
        { make: 'Dacia',   model: 'Sandero I', yearFrom: 2008, yearTo: 2012, engine: '1.5 dCi' },
      ],
    },
    {
      slug: 'kit-distribution-vw-golf-iv-19tdi-gates',
      compatibilities: [
        { make: 'Volkswagen', model: 'Golf IV',  yearFrom: 1997, yearTo: 2004, engine: '1.9 TDI' },
        { make: 'Volkswagen', model: 'Golf V',   yearFrom: 2003, yearTo: 2009, engine: '1.9 TDI' },
        { make: 'Volkswagen', model: 'Passat B6',yearFrom: 2005, yearTo: 2010, engine: '1.9 TDI' },
      ],
    },
    {
      slug: 'bougie-allumage-ngk-peugeot-307-16',
      compatibilities: [
        { make: 'Peugeot', model: '307', yearFrom: 2001, yearTo: 2008, engine: '1.6 16V 110' },
        { make: 'Peugeot', model: '308', yearFrom: 2007, yearTo: 2016, engine: '1.6 VTi' },
      ],
    },
    {
      slug: 'kit-distribution-peugeot-307-20hdi-gates',
      compatibilities: [
        { make: 'Peugeot', model: '307', yearFrom: 2001, yearTo: 2008, engine: '2.0 HDi' },
        { make: 'Peugeot', model: '308', yearFrom: 2007, yearTo: 2016, engine: '2.0 HDi' },
        { make: 'Citroën', model: 'C4 I',yearFrom: 2004, yearTo: 2010, engine: '2.0 HDi' },
      ],
    },

    // ─── Suspension ────────────────────────────────────────────────
    {
      slug: 'amortisseur-avant-peugeot-206-monroe',
      compatibilities: [
        { make: 'Peugeot', model: '206', yearFrom: 2000, yearTo: 2008 },
      ],
    },
    {
      slug: 'amortisseur-arriere-renault-clio-ii-monroe',
      compatibilities: [
        { make: 'Renault', model: 'Clio II', yearFrom: 1998, yearTo: 2005 },
      ],
    },
    {
      slug: 'rotule-direction-vw-golf-iv-febi',
      compatibilities: [
        { make: 'Volkswagen', model: 'Golf IV',   yearFrom: 1997, yearTo: 2004 },
        { make: 'Volkswagen', model: 'Polo IV',   yearFrom: 2001, yearTo: 2008 },
        { make: 'Seat',       model: 'Ibiza III', yearFrom: 2002, yearTo: 2008 },
        { make: 'Skoda',      model: 'Octavia II',yearFrom: 2004, yearTo: 2011 },
      ],
    },
    {
      slug: 'amortisseur-avant-vw-golf-v-sachs',
      compatibilities: [
        { make: 'Volkswagen', model: 'Golf V',  yearFrom: 2003, yearTo: 2009 },
        { make: 'Volkswagen', model: 'Golf VI', yearFrom: 2008, yearTo: 2013 },
      ],
    },
    {
      slug: 'ressort-helicoidaux-avant-peugeot-307-monroe',
      compatibilities: [
        { make: 'Peugeot', model: '307', yearFrom: 2001, yearTo: 2008 },
      ],
    },
    {
      slug: 'rotule-suspension-citroen-c3-febi',
      compatibilities: [
        { make: 'Citroën', model: 'C3 I',  yearFrom: 2002, yearTo: 2009 },
        { make: 'Peugeot', model: '206',   yearFrom: 2000, yearTo: 2008 },
        { make: 'Peugeot', model: '207',   yearFrom: 2006, yearTo: 2012 },
      ],
    },
    {
      slug: 'silent-bloc-avant-renault-megane-ii-febi',
      compatibilities: [
        { make: 'Renault', model: 'Megane II', yearFrom: 2002, yearTo: 2008 },
        { make: 'Renault', model: 'Scenic II', yearFrom: 2003, yearTo: 2009 },
      ],
    },

    // ─── Transmission ──────────────────────────────────────────────
    {
      slug: 'roulement-roue-avant-peugeot-206-skf',
      compatibilities: [
        { make: 'Peugeot', model: '206',  yearFrom: 2000, yearTo: 2008 },
        { make: 'Peugeot', model: '207',  yearFrom: 2006, yearTo: 2012 },
        { make: 'Citroën', model: 'C3 I', yearFrom: 2002, yearTo: 2009 },
      ],
    },
    {
      slug: 'kit-embrayage-peugeot-307-16-sachs',
      compatibilities: [
        { make: 'Peugeot', model: '307', yearFrom: 2001, yearTo: 2008, engine: '1.6 HDi' },
        { make: 'Peugeot', model: '308', yearFrom: 2007, yearTo: 2016, engine: '1.6 HDi' },
      ],
    },
    {
      slug: 'kit-embrayage-renault-megane-ii-sachs',
      compatibilities: [
        { make: 'Renault', model: 'Megane II', yearFrom: 2002, yearTo: 2008, engine: '1.5 dCi' },
        { make: 'Renault', model: 'Scenic II', yearFrom: 2003, yearTo: 2009, engine: '1.5 dCi' },
      ],
    },
    {
      slug: 'kit-embrayage-dacia-logan-sachs',
      compatibilities: [
        { make: 'Dacia',   model: 'Logan I',   yearFrom: 2004, yearTo: 2012 },
        { make: 'Dacia',   model: 'Sandero I', yearFrom: 2008, yearTo: 2012 },
        { make: 'Renault', model: 'Clio II',   yearFrom: 1998, yearTo: 2005 },
        { make: 'Renault', model: 'Logan',     yearFrom: 2004, yearTo: 2012 },
      ],
    },
    {
      slug: 'roulement-roue-avant-toyota-corolla-skf',
      compatibilities: [
        { make: 'Toyota', model: 'Corolla', yearFrom: 2000, yearTo: 2010 },
        { make: 'Toyota', model: 'Yaris',   yearFrom: 1999, yearTo: 2008 },
        { make: 'Toyota', model: 'Avensis', yearFrom: 2003, yearTo: 2011 },
      ],
    },

    // ─── Électricité ───────────────────────────────────────────────
    {
      slug: 'alternateur-peugeot-206-bosch',
      compatibilities: [
        { make: 'Peugeot', model: '206',  yearFrom: 2000, yearTo: 2008 },
        { make: 'Peugeot', model: '207',  yearFrom: 2006, yearTo: 2012 },
        { make: 'Citroën', model: 'C3 I', yearFrom: 2002, yearTo: 2009 },
      ],
    },
    {
      slug: 'demarreur-renault-clio-ii-bosch',
      compatibilities: [
        { make: 'Renault', model: 'Clio II', yearFrom: 1998, yearTo: 2005 },
        { make: 'Renault', model: 'Symbol',  yearFrom: 2002, yearTo: 2010 },
      ],
    },
    {
      slug: 'capteur-abs-avant-peugeot-307-bosch',
      compatibilities: [
        { make: 'Peugeot', model: '307', yearFrom: 2001, yearTo: 2008 },
      ],
    },
    {
      slug: 'sonde-lambda-toyota-corolla-bosch',
      compatibilities: [
        { make: 'Toyota', model: 'Corolla', yearFrom: 2000, yearTo: 2010 },
        { make: 'Toyota', model: 'Yaris',   yearFrom: 1999, yearTo: 2008 },
        { make: 'Toyota', model: 'Avensis', yearFrom: 2003, yearTo: 2011 },
      ],
    },

    // ─── Refroidissement ───────────────────────────────────────────
    {
      slug: 'radiateur-eau-peugeot-206-valeo',
      compatibilities: [
        { make: 'Peugeot', model: '206', yearFrom: 2000, yearTo: 2008 },
      ],
    },
    {
      slug: 'pompe-eau-renault-clio-15dci-gates',
      compatibilities: [
        { make: 'Renault', model: 'Clio III',  yearFrom: 2005, yearTo: 2012, engine: '1.5 dCi' },
        { make: 'Renault', model: 'Megane II', yearFrom: 2002, yearTo: 2008, engine: '1.5 dCi' },
        { make: 'Renault', model: 'Logan',     yearFrom: 2004, yearTo: 2012, engine: '1.5 dCi' },
        { make: 'Dacia',   model: 'Logan I',   yearFrom: 2004, yearTo: 2012, engine: '1.5 dCi' },
      ],
    },
    {
      slug: 'thermostat-vw-golf-iv-febi',
      compatibilities: [
        { make: 'Volkswagen', model: 'Golf IV', yearFrom: 1997, yearTo: 2004 },
        { make: 'Volkswagen', model: 'Polo IV', yearFrom: 2001, yearTo: 2008 },
      ],
    },
    {
      slug: 'vase-expansion-peugeot-307-febi',
      compatibilities: [
        { make: 'Peugeot', model: '307', yearFrom: 2001, yearTo: 2008 },
      ],
    },

    // ─── Carrosserie ───────────────────────────────────────────────
    {
      slug: 'pare-chocs-avant-peugeot-206-apret',
      compatibilities: [
        { make: 'Peugeot', model: '206', yearFrom: 2000, yearTo: 2008 },
      ],
    },
    {
      slug: 'capot-avant-peugeot-307',
      compatibilities: [
        { make: 'Peugeot', model: '307', yearFrom: 2001, yearTo: 2008 },
      ],
    },

    // ─── Échappement ───────────────────────────────────────────────
    {
      slug: 'silencieux-arriere-renault-clio-iii',
      compatibilities: [
        { make: 'Renault', model: 'Clio III', yearFrom: 2005, yearTo: 2012 },
      ],
    },
    {
      slug: 'silencieux-arriere-peugeot-307-20hdi',
      compatibilities: [
        { make: 'Peugeot', model: '307', yearFrom: 2001, yearTo: 2008, engine: '2.0 HDi' },
      ],
    },
    {
      slug: 'fap-filtre-particules-peugeot-308-16hdi',
      compatibilities: [
        { make: 'Peugeot', model: '308', yearFrom: 2007, yearTo: 2016, engine: '1.6 HDi' },
        { make: 'Citroën', model: 'C4 I',yearFrom: 2004, yearTo: 2010, engine: '1.6 HDi' },
      ],
    },
    {
      slug: 'pot-catalytique-peugeot-206-14',
      compatibilities: [
        { make: 'Peugeot', model: '206',  yearFrom: 2000, yearTo: 2008, engine: '1.4 8V 75' },
        { make: 'Peugeot', model: '207',  yearFrom: 2006, yearTo: 2012, engine: '1.4 8V' },
        { make: 'Citroën', model: 'C3 I', yearFrom: 2002, yearTo: 2009, engine: '1.4 8V 75' },
      ],
    },
  ]

  let compatCreated = 0
  for (const item of compatData) {
    const product = await prisma.product.findUnique({ where: { slug: item.slug } })
    if (!product) {
      console.warn(`⚠️  Produit non trouvé : ${item.slug}`)
      continue
    }
    for (const c of item.compatibilities) {
      await prisma.vehicleCompatibility.create({
        data: {
          productId: product.id,
          make: c.make,
          model: c.model,
          yearFrom: c.yearFrom,
          yearTo: c.yearTo,
          engine: c.engine,
        },
      })
      compatCreated++
    }
  }

  console.log(`✅ ${compatCreated} entrées VehicleCompatibility créées`)

  // ═══════════════════════════════════════════════════════════════════
  // 5. SAVED VEHICLES (utilisateurs test)
  // ═══════════════════════════════════════════════════════════════════

  // Trouver le yearId Peugeot 307 2005 pour l'engineId
  const year307 = await prisma.vehicleYear.findFirst({
    where: { year: 2005, model: { name: '307', make: { name: 'Peugeot' } } },
  })
  const engine307 = year307
    ? await prisma.vehicleEngine.findFirst({
        where: { yearId: year307.id, code: '2.0 HDi 110' },
      })
    : null

  const year206 = await prisma.vehicleYear.findFirst({
    where: { year: 2004, model: { name: '206', make: { name: 'Peugeot' } } },
  })
  const engine206 = year206
    ? await prisma.vehicleEngine.findFirst({
        where: { yearId: year206.id, code: '1.4 8V 75' },
      })
    : null

  const yearClio = await prisma.vehicleYear.findFirst({
    where: { year: 2008, model: { name: 'Clio III', make: { name: 'Renault' } } },
  })
  const engineClio = yearClio
    ? await prisma.vehicleEngine.findFirst({
        where: { yearId: yearClio.id, code: '1.5 dCi 85' },
      })
    : null

  // PRO : 2 véhicules clients
  await prisma.savedVehicle.upsert({
    where: { id: 'sv-pro-307' },
    update: {},
    create: {
      id: 'sv-pro-307',
      userId: proUser.id,
      make: 'Peugeot', model: '307', year: 2005,
      engine: '2.0 HDi 110',
      engineId: engine307?.id,
      isDefault: true,
      label: 'Peugeot 307 — M. Ben Ali',
      plate: '123 TU 4567',
    },
  })

  await prisma.savedVehicle.upsert({
    where: { id: 'sv-pro-clio' },
    update: {},
    create: {
      id: 'sv-pro-clio',
      userId: proUser.id,
      make: 'Renault', model: 'Clio III', year: 2008,
      engine: '1.5 dCi 85',
      engineId: engineClio?.id,
      isDefault: false,
      label: 'Clio III — Mme Trabelsi',
    },
  })

  // CLIENT : 1 véhicule principal
  await prisma.savedVehicle.upsert({
    where: { id: 'sv-client-206' },
    update: {},
    create: {
      id: 'sv-client-206',
      userId: clientUser.id,
      make: 'Peugeot', model: '206', year: 2004,
      engine: '1.4 8V 75',
      engineId: engine206?.id,
      isDefault: true,
      plate: '456 TU 7890',
    },
  })

  console.log('✅ SavedVehicle créés pour les utilisateurs test')
  console.log('🎉 Seed-search terminé avec succès!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
