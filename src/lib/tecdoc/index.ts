import { MockTecDocService } from './mock'
import type { TecDocService } from './types'

export { ARTICLE_GROUPS } from './mock'
export type { TecDocService, TecDocArticle, TecDocArticleGroup, TecDocCriteria, TecDocOemRef } from './types'

// Pour basculer sur le vrai TecDoc TAPI :
//   1. Créer src/lib/tecdoc/real.ts qui implémente TecDocService avec les appels TAPI réels
//   2. Passer USE_REAL_TECDOC=true dans .env.local
const USE_REAL = process.env.USE_REAL_TECDOC === 'true'

export function getTecDocService(): TecDocService {
  if (USE_REAL) {
    // const { RealTecDocService } = require('./real')
    // return new RealTecDocService(process.env.TECDOC_API_KEY!)
    throw new Error('Real TecDoc service not implemented yet — set USE_REAL_TECDOC=false')
  }
  return new MockTecDocService()
}
