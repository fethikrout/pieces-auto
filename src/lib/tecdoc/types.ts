// ─── Types alignés sur la structure TecDoc TAPI v4 ───────────────────────────

export interface TecDocArticleGroup {
  id: string
  name: string
  parentId?: string
}

export interface TecDocCriteria {
  name: string
  value: string
  unit?: string
}

export interface TecDocOemRef {
  brandName: string
  oemNumber: string
}

export interface TecDocArticle {
  articleId: string
  articleNumber: string
  brandName: string
  genericArticleDescription: string
  description?: string
  criteria: TecDocCriteria[]
  oemNumbers: TecDocOemRef[]
  images: string[]
  // Champs supplémentaires TecDoc TAPI réel
  packagingUnit?: number
  quantityPerPackagingUnit?: number
}

// Interface principale — même contrat pour mock et implémentation réelle
export interface TecDocService {
  /** Groupes d'articles disponibles pour un véhicule */
  getArticleGroups(vehicleId: string): Promise<TecDocArticleGroup[]>
  /** Articles compatibles avec un véhicule pour un groupe donné */
  getArticlesByVehicle(vehicleId: string, groupId: string, page?: number): Promise<TecDocArticle[]>
  /** Recherche par numéro OEM */
  getArticleByOem(oemNumber: string): Promise<TecDocArticle[]>
  /** Détail d'un article */
  getArticleDetails(articleId: string): Promise<TecDocArticle | null>
}
