import Dexie, { type EntityTable } from 'dexie'

export interface StoredArticle {
  id: number
  feedId: number
  feedName: string
  title: string
  url: string
  publishedAt: string | null
  lang: string | null
  fullText: string | null
  fullTextJa: string | null
  summary: string | null
  excerpt: string | null
  ogImage: string | null
  seenAt: string | null
  readAt: string | null
  bookmarkedAt: string | null
  likedAt: string | null
  downloadedAt: string
}

export interface SeenQueueItem {
  id?: number
  articleId: number
  ts: number
}

const db = new Dexie('oksskolten-companion') as Dexie & {
  articles: EntityTable<StoredArticle, 'id'>
  seenQueue: EntityTable<SeenQueueItem, 'id'>
}

db.version(1).stores({
  articles: 'id, feedId, publishedAt, downloadedAt, readAt, bookmarkedAt',
  seenQueue: '++id, articleId',
})

export { db }
