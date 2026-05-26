import ArticleForm from '../ArticleForm'

export const metadata = { title: 'Nouveau service — Admin' }

export default function NouveauServicePage() {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-gray-900">Nouveau service</h1>
        <p className="text-sm text-gray-500">Rédigez et publiez une page service</p>
      </div>
      <ArticleForm />
    </div>
  )
}
