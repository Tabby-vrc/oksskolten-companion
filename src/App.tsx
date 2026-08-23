import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { getToken } from './lib/config'
import { flushSeenQueue, prefetchUnread, canPrefetch } from './lib/sync'
import { TabBar } from './components/TabBar'
import { LoginPage } from './pages/LoginPage'
import { InboxPage } from './pages/InboxPage'
import { SavedPage } from './pages/SavedPage'
import { ArticlePage } from './pages/ArticlePage'
import { SettingsPage } from './pages/SettingsPage'
import './app.css'

function AuthedShell() {
  return (
    <>
      <Routes>
        <Route path="/" element={<InboxPage />} />
        <Route path="/saved" element={<SavedPage />} />
        <Route path="/article/:id" element={<ArticlePage />} />
        <Route path="/settings" element={<SettingsPage onLoggedOut={() => window.location.reload()} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <TabBar />
    </>
  )
}

function App() {
  const [authed, setAuthed] = useState(() => Boolean(getToken()))

  useEffect(() => {
    if (!authed) return
    const handleOnline = () => {
      void flushSeenQueue()
      if (canPrefetch()) void prefetchUnread()
    }
    window.addEventListener('online', handleOnline)
    if (navigator.onLine) handleOnline()
    return () => window.removeEventListener('online', handleOnline)
  }, [authed])

  return (
    <BrowserRouter>
      <div className="phone-shell">
        {authed ? (
          <AuthedShell />
        ) : (
          <Routes>
            <Route path="*" element={<LoginPage onLoggedIn={() => setAuthed(true)} />} />
          </Routes>
        )}
      </div>
    </BrowserRouter>
  )
}

export default App
