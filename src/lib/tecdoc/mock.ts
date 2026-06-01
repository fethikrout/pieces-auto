import type { TecDocService, TecDocArticle, TecDocArticleGroup } from './types'

// ─── Catalogues statiques ────────────────────────────────────────────────────

export const ARTICLE_GROUPS: TecDocArticleGroup[] = [
  { id: 'frein',        name: 'Freinage' },
  { id: 'disque',       name: 'Disque de frein',              parentId: 'frein' },
  { id: 'plaquette',    name: 'Plaquettes de frein',          parentId: 'frein' },
  { id: 'tambour',      name: 'Tambour de frein',             parentId: 'frein' },
  { id: 'filtre',       name: 'Filtration' },
  { id: 'filtre-huile', name: "Filtre à huile",               parentId: 'filtre' },
  { id: 'filtre-air',   name: "Filtre à air",                 parentId: 'filtre' },
  { id: 'filtre-hab',   name: "Filtre d'habitacle / pollen",  parentId: 'filtre' },
  { id: 'filtre-carb',  name: 'Filtre à carburant',           parentId: 'filtre' },
  { id: 'moteur',       name: 'Moteur' },
  { id: 'courroie',     name: 'Kit courroie de distribution', parentId: 'moteur' },
  { id: 'bougie',       name: 'Bougies d\'allumage',          parentId: 'moteur' },
  { id: 'joint-v',      name: 'Joint de culasse',             parentId: 'moteur' },
  { id: 'suspension',   name: 'Suspension' },
  { id: 'amortisseur',  name: 'Amortisseur',                  parentId: 'suspension' },
  { id: 'rotule',       name: 'Rotule de suspension',         parentId: 'suspension' },
  { id: 'roulement',    name: 'Roulement de roue',            parentId: 'suspension' },
  { id: 'transmission', name: 'Transmission' },
  { id: 'cardan',       name: 'Arbre de transmission / cardan', parentId: 'transmission' },
  { id: 'embrayage',    name: 'Kit embrayage',                parentId: 'transmission' },
  { id: 'electricite',  name: 'Électricité' },
  { id: 'alternateur',  name: 'Alternateur',                  parentId: 'electricite' },
  { id: 'demarreur',    name: 'Démarreur',                    parentId: 'electricite' },
  { id: 'batterie',     name: 'Batterie',                     parentId: 'electricite' },
]

// ─── Templates d'articles par groupe ─────────────────────────────────────────

type ArticleTemplate = {
  brand: string
  numberPrefix: string
  description: string
  criteria: { name: string; value: (seed: number) => string; unit?: string }[]
  oems: (make: string) => { brandName: string; oemNumber: string }[]
}

const BRANDS_BY_GROUP: Record<string, string[]> = {
  disque:       ['BREMBO', 'TRW', 'BOSCH', 'MEYLE', 'TEXTAR', 'FERODO'],
  plaquette:    ['BREMBO', 'TRW', 'BOSCH', 'FERODO', 'ATE', 'MINTEX'],
  tambour:      ['TRW', 'TEXTAR', 'BOSCH', 'ATE'],
  'filtre-huile': ['MANN-FILTER', 'BOSCH', 'FRAM', 'MAHLE', 'PURFLUX'],
  'filtre-air':   ['MANN-FILTER', 'BOSCH', 'MAHLE', 'PURFLUX', 'HENGST'],
  'filtre-hab':   ['MANN-FILTER', 'BOSCH', 'MAHLE', 'PURFLUX', 'HENGST'],
  'filtre-carb':  ['MANN-FILTER', 'BOSCH', 'MAHLE', 'PURFLUX'],
  courroie:     ['GATES', 'SKF', 'INA', 'CONTINENTAL', 'RUVILLE'],
  bougie:       ['NGK', 'BOSCH', 'DENSO', 'CHAMPION'],
  'joint-v':    ['ELRING', 'VICTOR REINZ', 'GOETZE'],
  amortisseur:  ['SACHS', 'MONROE', 'BILSTEIN', 'KYB', 'LEMFÖRDER'],
  rotule:       ['LEMFÖRDER', 'MEYLE', 'MOOG', 'FEBI'],
  roulement:    ['SKF', 'FAG', 'TIMKEN', 'RUVILLE', 'SNR'],
  cardan:       ['GKN', 'LÖBRO', 'RUVILLE', 'QUINTON HAZELL'],
  embrayage:    ['SACHS', 'LUK', 'VALEO', 'AISIN'],
  alternateur:  ['VALEO', 'BOSCH', 'HELLA', 'MAGNETI MARELLI'],
  demarreur:    ['VALEO', 'BOSCH', 'HELLA', 'MAGNETI MARELLI'],
  batterie:     ['VARTA', 'BOSCH', 'EXIDE', 'BANNER', 'TUDOR'],
}

// Spécifications techniques réalistes par groupe
const CRITERIA_TEMPLATES: Record<string, (seed: number) => Array<{ name: string; value: string; unit?: string }>> = {
  disque: (s) => [
    { name: 'Diamètre extérieur',     value: pick(s, ['256', '280', '288', '300', '312', '330']), unit: 'mm' },
    { name: 'Épaisseur min.',          value: pick(s + 1, ['20', '22', '24', '26', '28']),          unit: 'mm' },
    { name: 'Épaisseur',              value: String(parseInt(pick(s + 1, ['20', '22', '24', '26', '28'])) + 2), unit: 'mm' },
    { name: 'Nombre de trous',        value: pick(s + 2, ['4', '5']),                               unit: '' },
    { name: 'Type',                   value: pick(s + 3, ['Ventilé', 'Plein', 'Percé']),            unit: '' },
  ],
  plaquette: (s) => [
    { name: 'Hauteur',                value: pick(s, ['52.0', '54.5', '58.0', '62.0', '65.5']),     unit: 'mm' },
    { name: 'Largeur',                value: pick(s + 1, ['115.0', '120.5', '130.0', '145.0']),     unit: 'mm' },
    { name: 'Épaisseur',              value: pick(s + 2, ['17.0', '18.5', '19.0', '20.0']),         unit: 'mm' },
    { name: 'Système de freinage',    value: pick(s + 3, ['ATE', 'BOSCH', 'LUCAS', 'TRW']),         unit: '' },
  ],
  'filtre-huile': (s) => [
    { name: 'Diamètre extérieur',     value: pick(s, ['65', '68', '72', '76', '80']),               unit: 'mm' },
    { name: 'Hauteur',                value: pick(s + 1, ['80', '88', '95', '102', '110']),          unit: 'mm' },
    { name: 'Pression d\'ouverture',  value: pick(s + 2, ['0.08', '0.12', '0.15', '0.18']),         unit: 'bar' },
  ],
  'filtre-air': (s) => [
    { name: 'Longueur',               value: pick(s, ['200', '220', '240', '260', '300']),           unit: 'mm' },
    { name: 'Largeur',                value: pick(s + 1, ['150', '170', '185', '200']),              unit: 'mm' },
    { name: 'Hauteur',                value: pick(s + 2, ['35', '40', '45', '50', '55']),            unit: 'mm' },
    { name: 'Forme',                  value: pick(s + 3, ['Rectangulaire', 'Circulaire', 'Conique']),unit: '' },
  ],
  amortisseur: (s) => [
    { name: 'Longueur totale',        value: pick(s, ['430', '460', '490', '520', '550']),           unit: 'mm' },
    { name: 'Course',                 value: pick(s + 1, ['130', '145', '160', '175']),              unit: 'mm' },
    { name: 'Tige diam.',             value: pick(s + 2, ['14', '16', '18', '20']),                  unit: 'mm' },
    { name: 'Type',                   value: pick(s + 3, ['Pression gaz', 'Hydraulique', 'Twin-tube']), unit: '' },
    { name: 'Axe de montage',         value: pick(s + 4, ['Avant gauche', 'Avant droit', 'Arrière']), unit: '' },
  ],
  batterie: (s) => [
    { name: 'Capacité',               value: pick(s, ['44', '54', '60', '70', '80', '95']),          unit: 'Ah' },
    { name: 'Courant de démarrage',   value: pick(s + 1, ['360', '420', '520', '640', '760']),       unit: 'A' },
    { name: 'Tension',                value: '12',                                                    unit: 'V' },
    { name: 'Longueur',               value: pick(s + 2, ['207', '215', '242', '278']),               unit: 'mm' },
    { name: 'Largeur',                value: pick(s + 3, ['175', '175', '175', '175']),               unit: 'mm' },
    { name: 'Hauteur',                value: pick(s + 4, ['175', '175', '175', '190']),               unit: 'mm' },
  ],
}

// OEM references réalistes par marque de véhicule
const OEM_REFS: Record<string, Record<string, string[]>> = {
  Peugeot: {
    disque:       ['4246 82', '4249 51', '4246 B3', '95660488'],
    plaquette:    ['4252 22', '4252 73', '425258'],
    'filtre-huile': ['1109 AY', '1109 CQ', '1109 Z3'],
    'filtre-air': ['1444 QH', '1444 VH', '1444 EF'],
    amortisseur:  ['5206 EV', '5206 FK', '5206 AH'],
  },
  Renault: {
    disque:       ['7701 205 560', '7701 208 165', '7711 130 071'],
    plaquette:    ['7701 207 428', '7701 208 309'],
    'filtre-huile': ['8200 768 927', '7700 274 177'],
    'filtre-air': ['7701 478 957', '8200 231 188'],
    amortisseur:  ['8200 082 916', '7700 417 200'],
  },
  Volkswagen: {
    disque:       ['1J0 615 301 AA', '1K0 615 301 L', '5Q0 615 301 AA'],
    plaquette:    ['1K0 698 151 G', '8E0 698 151 E'],
    'filtre-huile': ['06A 115 561 B', '06J 115 403 C'],
    'filtre-air': ['1H0 129 620', '1J0 129 620 A'],
    amortisseur:  ['1J0 413 031 BE', '6R0 413 031 C'],
  },
  Toyota: {
    disque:       ['43512-02200', '43512-05041', '43512-12600'],
    plaquette:    ['04465-02180', '04465-33110'],
    'filtre-huile': ['90915-10003', '90915-YZZD1'],
    'filtre-air': ['17801-21050', '17801-37021'],
    amortisseur:  ['48510-09N90', '48510-80449'],
  },
  Hyundai: {
    disque:       ['51712-3K050', '51712-1G050', '51712-3N050'],
    plaquette:    ['58101-1HA30', '58101-3SA30'],
    'filtre-huile': ['26300-35503', '26300-35504'],
    'filtre-air': ['28113-2E000', '28113-4A001'],
  },
  Kia: {
    disque:       ['58411-2B020', '58411-3W000'],
    plaquette:    ['58101-3XA30', '58101-A2A50'],
    'filtre-huile': ['26300-35503', '26300-35504'],
    'filtre-air': ['28113-2E000', '28113-A9500'],
  },
}

// ─── Utilitaires ──────────────────────────────────────────────────────────────

function pick<T>(seed: number, arr: T[]): T {
  return arr[Math.abs(seed) % arr.length]
}

function seededHash(str: string): number {
  let h = 5381
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h) ^ str.charCodeAt(i)
  return Math.abs(h)
}

function generateArticleNumber(brand: string, groupId: string, seed: number): string {
  const nums: Record<string, string> = {
    'BREMBO': `09.${String(seed % 900 + 100).padStart(3, '0')}.1${seed % 9}`,
    'TRW':    `DF${seed % 9000 + 1000}`,
    'BOSCH':  `0 ${pick(seed, ['451', '986', '242'])} ${seed % 900 + 100} ${seed % 900 + 100}`,
    'MANN-FILTER': pick(seed, ['W', 'C', 'H', 'CU']) + ` ${seed % 900 + 100}/${seed % 9 + 1}`,
    'SACHS':  String(seed % 900000 + 100000),
    'GATES':  `K${seed % 9000 + 25000}`,
    'NGK':    pick(seed, ['BKR', 'BKRE', 'LFR']) + `${seed % 9}E-${seed % 9}${seed % 9}`,
    'VALEO':  String(seed % 900000 + 100000),
    'SKF':    `VKBJ ${seed % 9000 + 10000}`,
    'VARTA':  `${pick(seed, ['A', 'B', 'C', 'D', 'E'])}${seed % 90 + 10} ${seed % 900 + 100}`,
    'MONROE': `E${seed % 9000 + 1000}`,
    'KYB':    String(seed % 900000 + 333100),
  }
  return nums[brand] ?? `${brand.substring(0, 3).toUpperCase()}${seed % 90000 + 10000}`
}

function generateArticles(vehicleId: string, groupId: string, make: string): TecDocArticle[] {
  const base = seededHash(`${vehicleId}:${groupId}`)
  const brands = BRANDS_BY_GROUP[groupId] ?? ['BOSCH', 'VALEO', 'FEBI']
  const criteriaFn = CRITERIA_TEMPLATES[groupId]
  const count = 3 + (base % 5) // 3 à 7 articles

  return brands.slice(0, count).map((brand, i) => {
    const seed = seededHash(`${vehicleId}:${groupId}:${brand}:${i}`)
    const articleId = `TD-${groupId}-${seed}`
    const oemBase = OEM_REFS[make]?.[groupId] ?? OEM_REFS['Peugeot'][groupId] ?? ['N/A']
    const oemNumber = oemBase[seed % oemBase.length]

    return {
      articleId,
      articleNumber: generateArticleNumber(brand, groupId, seed),
      brandName: brand,
      genericArticleDescription: ARTICLE_GROUPS.find(g => g.id === groupId)?.name ?? groupId,
      criteria: criteriaFn ? criteriaFn(seed) : [],
      oemNumbers: oemNumber
        ? [{ brandName: make, oemNumber }]
        : [],
      images: [],
      packagingUnit: 1,
      quantityPerPackagingUnit: groupId === 'plaquette' ? 4 : 1,
    }
  })
}

// ─── Implémentation mock ──────────────────────────────────────────────────────

export class MockTecDocService implements TecDocService {
  async getArticleGroups(vehicleId: string): Promise<typeof ARTICLE_GROUPS> {
    await delay(80)
    // Retourne tous les groupes (en réel TecDoc filtre par véhicule)
    return ARTICLE_GROUPS
  }

  async getArticlesByVehicle(vehicleId: string, groupId: string): Promise<TecDocArticle[]> {
    await delay(120)
    // Extraire la marque du vehicleId (format: "make:model:year")
    const make = vehicleId.split(':')[0] ?? 'Peugeot'
    return generateArticles(vehicleId, groupId, make)
  }

  async getArticleByOem(oemNumber: string): Promise<TecDocArticle[]> {
    await delay(100)
    const clean = oemNumber.replace(/\s/g, '').toUpperCase()
    const results: TecDocArticle[] = []

    for (const [make, groups] of Object.entries(OEM_REFS)) {
      for (const [groupId, refs] of Object.entries(groups)) {
        const match = refs.find(r => r.replace(/\s/g, '').toUpperCase().includes(clean) || clean.includes(r.replace(/\s/g, '').toUpperCase()))
        if (match) {
          const seed = seededHash(`oem:${clean}:${groupId}`)
          const brands = BRANDS_BY_GROUP[groupId] ?? ['BOSCH']
          const brand = brands[seed % brands.length]
          const criteriaFn = CRITERIA_TEMPLATES[groupId]
          results.push({
            articleId: `TD-oem-${seed}`,
            articleNumber: generateArticleNumber(brand, groupId, seed),
            brandName: brand,
            genericArticleDescription: ARTICLE_GROUPS.find(g => g.id === groupId)?.name ?? groupId,
            criteria: criteriaFn ? criteriaFn(seed) : [],
            oemNumbers: [{ brandName: make, oemNumber: match }],
            images: [],
          })
        }
      }
    }
    return results
  }

  async getArticleDetails(articleId: string): Promise<TecDocArticle | null> {
    await delay(80)
    // Reconstituire l'article depuis l'ID (format TD-{groupId}-{seed})
    const parts = articleId.split('-')
    if (parts.length < 3 || parts[0] !== 'TD') return null
    const groupId = parts[1]
    const seed = parseInt(parts[2]) || 0
    const brands = BRANDS_BY_GROUP[groupId] ?? ['BOSCH']
    const brand = brands[seed % brands.length]
    const criteriaFn = CRITERIA_TEMPLATES[groupId]
    return {
      articleId,
      articleNumber: generateArticleNumber(brand, groupId, seed),
      brandName: brand,
      genericArticleDescription: ARTICLE_GROUPS.find(g => g.id === groupId)?.name ?? groupId,
      criteria: criteriaFn ? criteriaFn(seed) : [],
      oemNumbers: [],
      images: [],
    }
  }
}

function delay(ms: number) {
  return new Promise(r => setTimeout(r, ms))
}
