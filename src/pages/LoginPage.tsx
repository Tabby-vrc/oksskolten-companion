import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { login, ApiError } from '../lib/api'
import { getApiBase, setApiBase, setToken } from '../lib/config'

export function LoginPage({ onLoggedIn }: { onLoggedIn: () => void }) {
  const navigate = useNavigate()
  const [apiBase, setApiBaseInput] = useState(getApiBase() ?? '')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (!apiBase.trim()) {
      setError('サーバーURLを入力してください')
      return
    }
    setLoading(true)
    try {
      setApiBase(apiBase.trim())
      const res = await login(email, password)
      setToken(res.token)
      onLoggedIn()
      navigate('/')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'ログインに失敗しました')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="form-page" onSubmit={handleSubmit}>
      <div className="form-title">
        Ok<span style={{ color: 'var(--glacier)', fontStyle: 'italic' }}>ss</span>kolten Companion
      </div>

      <div className="form-field">
        <label>サーバーURL</label>
        <input
          type="url"
          placeholder="https://your-oksskolten.example.com"
          value={apiBase}
          onChange={(e) => setApiBaseInput(e.target.value)}
          autoCapitalize="off"
          autoCorrect="off"
        />
      </div>

      <div className="form-field">
        <label>メールアドレス</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoCapitalize="off"
          autoCorrect="off"
          required
        />
      </div>

      <div className="form-field">
        <label>パスワード</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </div>

      {error && <div className="error-text">{error}</div>}

      <button type="submit" className="btn-primary" disabled={loading}>
        {loading ? 'ログイン中…' : 'ログイン'}
      </button>
    </form>
  )
}
