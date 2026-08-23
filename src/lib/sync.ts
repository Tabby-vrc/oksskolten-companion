import { db } from './db'
import { listUnreadArticles, getArticleByUrl, batchMarkSeen, type RemoteArticleSummary } from './api'

export interface DownloadProgress {
  total: number
  done: number
}

function isOnWifi(): boolean {
  const conn = (navigator as Navigator & { connection?: { type?: string; effectiveType?: string } }).connection
  if (!conn) return navigator.onLine
  if (conn.type) return conn.type === 'wifi'
  return conn.effectiveType === '4g'
}

export function canPrefetch(): boolean {
  return navigator.onLine && isOnWifi()
}

async function downloadArticle(summary: RemoteArticleSummary): Promise<void> {
  const detail = await getArticleByUrl(summary.url)
  await db.articles.put({
    id: detail.id,
    feedId: detail.feed_id,
    feedName: detail.feed_name,
    title: detail.title,
    url: detail.url,
    publishedAt: detail.published_at,
    lang: detail.lang,
    fullText: detail.full_text,
    fullTextJa: detail.full_text_ja,
    summary: detail.summary,
    excerpt: detail.excerpt,
    ogImage: detail.og_image,
    seenAt: detail.seen_at,
    readAt: detail.read_at,
    bookmarkedAt: detail.bookmarked_at,
    likedAt: detail.liked_at,
    downloadedAt: new Date().toISOString(),
  })
}

// Spread out sequential downloads so a large unread backlog doesn't trip the
// server's global rate limit (100 req/min as of docs/spec/40_auth.md).
const DOWNLOAD_INTERVAL_MS = 350

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

type ProgressListener = (p: DownloadProgress | null) => void
const progressListeners = new Set<ProgressListener>()

export function subscribePrefetchProgress(listener: ProgressListener): () => void {
  progressListeners.add(listener)
  return () => progressListeners.delete(listener)
}

function emitProgress(p: DownloadProgress | null): void {
  for (const listener of progressListeners) listener(p)
}

let prefetchInFlight: Promise<{ downloaded: number }> | null = null

export function prefetchUnread(): Promise<{ downloaded: number }> {
  if (prefetchInFlight) return prefetchInFlight
  prefetchInFlight = runPrefetch().finally(() => {
    prefetchInFlight = null
  })
  return prefetchInFlight
}

async function runPrefetch(): Promise<{ downloaded: number }> {
  const { articles } = await listUnreadArticles(100)
  const existingIds = new Set(await db.articles.toCollection().primaryKeys())
  const toDownload = articles.filter((a) => !existingIds.has(a.id))

  let done = 0
  try {
    emitProgress({ total: toDownload.length, done })

    for (const article of toDownload) {
      await downloadArticle(article)
      done += 1
      emitProgress({ total: toDownload.length, done })
      if (done < toDownload.length) await sleep(DOWNLOAD_INTERVAL_MS)
    }

    return { downloaded: toDownload.length }
  } finally {
    setTimeout(() => emitProgress(null), 1500)
  }
}

export async function queueSeen(articleId: number): Promise<void> {
  await db.seenQueue.add({ articleId, ts: Date.now() })
  await db.articles.update(articleId, { seenAt: new Date().toISOString() })
}

let flushing = false

export async function flushSeenQueue(): Promise<void> {
  if (flushing || !navigator.onLine) return
  flushing = true
  try {
    const items = await db.seenQueue.toArray()
    if (items.length === 0) return

    const ids = [...new Set(items.map((i) => i.articleId))]
    await batchMarkSeen(ids)
    await db.seenQueue.clear()
  } finally {
    flushing = false
  }
}
