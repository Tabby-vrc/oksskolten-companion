import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../lib/db'
import { ArticleCard } from '../components/ArticleCard'

export function SavedPage() {
  const articles = useLiveQuery(
    () => db.articles.orderBy('downloadedAt').reverse().filter((a) => Boolean(a.bookmarkedAt) || Boolean(a.readAt)).toArray(),
    [],
  )

  return (
    <>
      <div className="app-header">
        <div className="app-title">保存済</div>
      </div>
      <div className="feed">
        {articles?.length === 0 && (
          <div className="empty-state">既読・ブックマーク済みの記事がここに表示されます。</div>
        )}
        {articles?.map((article) => (
          <ArticleCard key={article.id} article={article} downloaded />
        ))}
      </div>
    </>
  )
}
