import { Link } from 'react-router-dom'
import type { StoredArticle } from '../lib/db'

function timeAgo(iso: string | null): string {
  if (!iso) return ''
  const diffMs = Date.now() - new Date(iso).getTime()
  const hours = Math.floor(diffMs / 3_600_000)
  if (hours < 1) return 'たった今'
  if (hours < 24) return `${hours}時間前`
  const days = Math.floor(hours / 24)
  return `${days}日前`
}

interface ArticleCardProps {
  article: StoredArticle
  downloaded: boolean
}

export function ArticleCard({ article, downloaded }: ArticleCardProps) {
  return (
    <Link to={`/article/${article.id}`} className="card">
      <div className="card-top">
        <span className="feed-name mono">{article.feedName.toUpperCase()}</span>
        <div className={`offline-badge mono${downloaded ? '' : ' pending'}`}>
          <svg
            className="peak-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke={downloaded ? '#d98f52' : '#8b8fa3'}
            strokeWidth="2"
          >
            <path d="M3 20 L9 8 L13 15 L16 10 L21 20 Z" />
          </svg>
          {downloaded ? 'オフライン可' : '待機中'}
        </div>
      </div>
      <div className="article-title">{article.title}</div>
      <div className="article-excerpt">{article.excerpt}</div>
      <div className="card-meta mono">
        <span>{timeAgo(article.publishedAt)}</span>
        {article.bookmarkedAt && <span>ブックマーク</span>}
        {article.likedAt && <span>いいね済</span>}
      </div>
    </Link>
  )
}
