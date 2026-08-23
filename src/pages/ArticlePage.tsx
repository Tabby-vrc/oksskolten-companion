import { useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../lib/db'
import { queueSeen, flushSeenQueue } from '../lib/sync'

export function ArticlePage() {
  const { id } = useParams<{ id: string }>()
  const articleId = Number(id)
  const article = useLiveQuery(() => db.articles.get(articleId), [articleId])

  useEffect(() => {
    if (!article || article.seenAt) return
    void queueSeen(articleId).then(() => flushSeenQueue())
  }, [article, articleId])

  if (article === undefined) return null
  if (article === null) {
    return (
      <div className="article-page">
        <Link to="/" className="back-link mono">
          ← Inboxへ戻る
        </Link>
        <div className="empty-state">記事が見つかりません（未ダウンロードの可能性があります）</div>
      </div>
    )
  }

  const body = article.fullTextJa ?? article.fullText ?? article.excerpt ?? ''

  return (
    <div className="article-page">
      <Link to="/" className="back-link mono">
        ← Inboxへ戻る
      </Link>
      <span className="feed-name mono">{article.feedName.toUpperCase()}</span>
      <h1>{article.title}</h1>
      <div className="article-body">{body}</div>
    </div>
  )
}
