import { NextRequest, NextResponse } from 'next/server'
import { getTecDocService } from '@/lib/tecdoc'

/**
 * API TecDoc (mock ou réelle selon USE_REAL_TECDOC)
 *
 * GET /api/tecdoc?action=groups&vehicleId=Peugeot:308:2015
 * GET /api/tecdoc?action=articles&vehicleId=Peugeot:308:2015&groupId=disque
 * GET /api/tecdoc?action=article&articleId=TD-disque-123456
 * GET /api/tecdoc?action=crossref&oem=1K0615301L
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const action = searchParams.get('action')
  const svc = getTecDocService()

  try {
    switch (action) {
      case 'groups': {
        const vehicleId = searchParams.get('vehicleId')
        if (!vehicleId) return NextResponse.json({ error: 'vehicleId requis' }, { status: 400 })
        const groups = await svc.getArticleGroups(vehicleId)
        return NextResponse.json(groups)
      }

      case 'articles': {
        const vehicleId = searchParams.get('vehicleId')
        const groupId   = searchParams.get('groupId')
        if (!vehicleId || !groupId) return NextResponse.json({ error: 'vehicleId et groupId requis' }, { status: 400 })
        const articles = await svc.getArticlesByVehicle(vehicleId, groupId)
        return NextResponse.json(articles)
      }

      case 'article': {
        const articleId = searchParams.get('articleId')
        if (!articleId) return NextResponse.json({ error: 'articleId requis' }, { status: 400 })
        const article = await svc.getArticleDetails(articleId)
        if (!article) return NextResponse.json({ error: 'Article introuvable' }, { status: 404 })
        return NextResponse.json(article)
      }

      case 'crossref': {
        const oem = searchParams.get('oem')
        if (!oem) return NextResponse.json({ error: 'oem requis' }, { status: 400 })
        const articles = await svc.getArticleByOem(oem)
        return NextResponse.json(articles)
      }

      default:
        return NextResponse.json(
          { error: 'action invalide', actions: ['groups', 'articles', 'article', 'crossref'] },
          { status: 400 },
        )
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
