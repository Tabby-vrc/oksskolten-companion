import { useNavigate } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../lib/db'
import { getApiBase, clearToken } from '../lib/config'

export function SettingsPage({ onLoggedOut }: { onLoggedOut: () => void }) {
  const navigate = useNavigate()
  const articleCount = useLiveQuery(() => db.articles.count(), [])
  const queueCount = useLiveQuery(() => db.seenQueue.count(), [])

  function handleLogout() {
    clearToken()
    onLoggedOut()
    navigate('/login')
  }

  async function handleClearCache() {
    await db.articles.clear()
    await db.seenQueue.clear()
  }

  return (
    <div className="settings-page">
      <div className="app-header" style={{ padding: '0 0 16px' }}>
        <div className="app-title">設定</div>
      </div>

      <div className="settings-section">
        <h2 className="mono">接続</h2>
        <div className="settings-row">
          <span>サーバー</span>
          <span className="value mono">{getApiBase()}</span>
        </div>
      </div>

      <div className="settings-section">
        <h2 className="mono">ストレージ</h2>
        <div className="settings-row">
          <span>保存済み記事</span>
          <span className="value mono">{articleCount ?? 0}件</span>
        </div>
        <div className="settings-row">
          <span>既読同期待ち</span>
          <span className="value mono">{queueCount ?? 0}件</span>
        </div>
        <button className="btn-secondary" style={{ marginTop: 12 }} onClick={() => void handleClearCache()}>
          ローカルキャッシュを削除
        </button>
      </div>

      <div className="settings-section">
        <button className="btn-secondary btn-danger" onClick={handleLogout}>
          ログアウト
        </button>
      </div>
    </div>
  )
}
