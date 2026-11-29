import { HashRouter, Routes, Route, Navigate, NavLink, Outlet, useParams, Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ToastProvider, ErrorScreen } from './components/ui'
import { api } from './services/api'
import { loginUrl } from './config'
import Landing from './pages/Landing'
import Servers from './pages/Servers'
import Overview from './pages/Overview'
import GitHub from './pages/GitHub'
import GitHubDetail from './pages/GitHubDetail'
import Messages from './pages/Messages'
import Commands from './pages/Commands'
import Moderation from './pages/Moderation'
import ReactionRoles from './pages/ReactionRoles'
import Welcome from './pages/Welcome'
import Analytics from './pages/Analytics'
import { MODULES } from './modules'

function Guard() {
  const { authed, busy, error } = useAuth()
  if (busy) return <div className="center">Signing in with Discord…</div>
  if (error) return <ErrorScreen code={error.status} message={error.message} action={<a className="btn discord" href={loginUrl()}>Sign in again</a>} />
  return authed ? <Outlet /> : <Navigate to="/" replace />
}

export function useGuild() {
  const { guildId } = useParams()
  const [guild, setGuild] = useState(null)
  const [err, setErr] = useState(null)
  useEffect(() => {
    api.guilds().then((l) => setGuild(l.find((x) => x.id === guildId) || null)).catch(setErr)
  }, [guildId])
  return { guildId, guild, err }
}

function GuildLayout() {
  const { user, logout } = useAuth()
  const { guildId, guild, err } = useGuild()
  const [down, setDown] = useState(false)
  useEffect(() => {   // light health check every 60 s, only inside a server
    const ping = () => api.health().then(() => setDown(false)).catch(() => setDown(true))
    ping(); const t = setInterval(ping, 60000); return () => clearInterval(t)
  }, [])
  if (err) return <ErrorScreen code={err.status} message={err.message} />
  const manager = guild?.can_manage
  return (
    <div className="shell">
      <aside className="rail">
        <Link to="/servers" className="back">← Servers</Link>
        <div className="gname">{guild?.name || '…'}</div>
        <nav>
          {MODULES.filter((m) => manager || !m.staff).map((m) =>
            <NavLink key={m.to} to={m.to} end={m.end} className={({ isActive }) => (isActive ? 'on' : '')}>{m.label}</NavLink>)}
        </nav>
        <div className="me">{user?.username || 'Account'}<button onClick={logout}>Log out</button></div>
      </aside>
      <main>
        {down && <div className="banner">The bot isn't responding. Changes are disabled until it's back.</div>}
        <Outlet context={{ guildId, guild, manager, down }} />
      </main>
    </div>
  )
}

export default function App() {
  return (
    <HashRouter>
      <AuthProvider><ToastProvider>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route element={<Guard />}>
            <Route path="/servers" element={<Servers />} />
            <Route path="/g/:guildId" element={<GuildLayout />}>
              <Route index element={<Overview />} />
              <Route path="github" element={<GitHub />} />
              <Route path="github/:token" element={<GitHubDetail />} />
              <Route path="messages" element={<Messages />} />
              <Route path="commands" element={<Commands />} />
              <Route path="moderation" element={<Moderation />} />
              <Route path="reaction-roles" element={<ReactionRoles />} />
              <Route path="welcome" element={<Welcome />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="*" element={<ErrorScreen code={404} />} />
            </Route>
          </Route>
          <Route path="*" element={<ErrorScreen code={404} action={<Link className="btn" to="/">Back to home</Link>} />} />
        </Routes>
      </ToastProvider></AuthProvider>
    </HashRouter>
  )
}
