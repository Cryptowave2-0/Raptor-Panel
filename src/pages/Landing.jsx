import { Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { loginUrl } from '../config'
import { api } from '../services/api'
import EmbedPreview, { emptyMsg } from '../components/EmbedPreview'

const demo = (() => {
  const m = emptyMsg()
  m.embed = { ...m.embed, color: '#3fb950', title: 'Pull request #42 merged', url: '#',
    description: '**Cryptowave2-0/Raptor** — `feat: branch filter` is now on `main`.',
    author: { name: 'planet_edit', icon_url: '' }, footer: 'Raptor · GitHub',
    fields: [{ name: 'Branch', value: 'main', inline: true }, { name: 'CI', value: 'Passed', inline: true }] }
  m.buttons = [{ label: 'View on GitHub' }]
  return m
})()

export default function Landing() {
  const { authed, busy } = useAuth()
  const [stats, setStats] = useState(null)
  useEffect(() => { api.health().then(setStats).catch(() => {}) }, [])
  if (authed && !busy) return <Navigate to="/servers" replace />
  return (
    <div className="landing">
      <div className="lcopy">
        <h1>Your GitHub repos, living in Discord.</h1>
        <p>Raptor links each repository to a forum thread and posts commits, releases and builds right where your team reads them. This panel lets you configure everything without touching code.</p>
        <a className="btn discord big" href={loginUrl()}>Sign in with Discord</a>
        <p className="muted small">Raptor reads your identity and your server list. Nothing else.
          {stats?.guilds != null && ` Already running on ${stats.guilds} servers.`}</p>
      </div>
      <div className="lstage"><div className="lglass"><EmbedPreview msg={demo} /></div></div>
    </div>
  )
}
