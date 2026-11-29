import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../services/api'
import { inviteUrl } from '../config'
import { ErrorScreen } from '../components/ui'

export default function Servers() {
  const [list, setList] = useState(null)
  const [q, setQ] = useState('')
  const [err, setErr] = useState(null)
  const load = (force) => api.guilds(force).then(setList).catch(setErr)
  useEffect(() => { load() }, [])
  if (err) return <ErrorScreen code={err.status} message={err.message} />
  const shown = (list || []).filter((g) => g.name.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="pad wide">
      <div className="row"><h1>Choose a server</h1><button className="btn ghost" onClick={() => load(true)}>Refresh</button></div>
      <input className="in" placeholder="Search servers" value={q} onChange={(e) => setQ(e.target.value)} />
      {!list ? <p className="muted">Loading…</p> : shown.length === 0 ? <p className="muted">No servers found. You need Administrator or Manage Server permission.</p> : (
        <div className="grid">
          {shown.map((g) => {
            const icon = g.icon && `https://cdn.discordapp.com/icons/${g.id}/${g.icon}.png?size=96`
            const inner = <>
              {icon ? <img src={icon} alt="" /> : <span className="gi">{g.name[0]}</span>}
              <b>{g.name}</b>
              <span className={'chip ' + (g.bot_present ? 'ok' : '')}>{g.bot_present ? (g.can_manage ? 'Configurable' : 'My repos') : 'Bot not added'}</span>
            </>
            return g.bot_present
              ? <Link key={g.id} className="gcard" to={`/g/${g.id}`}>{inner}</Link>
              : <a key={g.id} className="gcard off" href={inviteUrl(g.id)}>{inner}</a>
          })}
        </div>
      )}
    </div>
  )
}
