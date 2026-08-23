import { useEffect, useState, useCallback } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../lib/db'
import { prefetchUnread, canPrefetch, subscribePrefetchProgress, type DownloadProgress } from '../lib/sync'
import { SummitProgress } from '../components/SummitProgress'
import { ArticleCard } from '../components/ArticleCard'

export function InboxPage() {
  const articles = useLiveQuery(
    () => db.articles.orderBy('publishedAt').reverse().filter((a) => !a.readAt).toArray(),
    [],
  )
  const [progress, setProgress] = useState<DownloadProgress | null>(null)
  const [syncError, setSyncError] = useState<string | null>(null)

  useEffect(() => subscribePrefetchProgress(setProgress), [])

  const runPrefetch = useCallback(async () => {
    if (!canPrefetch()) return
    setSyncError(null)
    try {
      await prefetchUnread()
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : '先読みに失敗しました')
    }
  }, [])

  return (
    <>
      {progress && progress.total > 0 && (
        <SummitProgress
          total={progress.total}
          done={progress.done}
          label="Wi-Fi 先読み中"
          caption={
            progress.done >= progress.total
              ? '山頂に到達しました'
              : `あと${progress.total - progress.done}件・自動で山頂に到達します`
          }
        />
      )}

      <div className="app-header">
        <div className="app-title">
          Ok<span>ss</span>kolten
        </div>
        <button className="filter-pill mono" onClick={() => void runPrefetch()}>
          {syncError ? 'エラー・再試行' : '未読 · すべて'}
        </button>
      </div>

      <div className="feed">
        {articles?.length === 0 && (
          <div className="empty-state">
            未読記事がありません。Wi-Fi接続時に自動で先読みされます。
          </div>
        )}
        {articles?.map((article) => (
          <ArticleCard key={article.id} article={article} downloaded />
        ))}
      </div>
    </>
  )
}
