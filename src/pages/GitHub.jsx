import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useOutletContext } from 'react-router-dom'
import { api } from '../services/api'
import { useToast, ErrorScreen } from '../components/ui'
import { EVENTS } from '../githubEvents'

function Row({ link, guildId, canEdit }) {
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const on = EVENTS.filter(([k]) => link.events[k])
  const refresh = async () => {
    setBusy(true)
    try { await api.githubRefresh(guildId, link.token); toast("Thread's main message refreshed") } catch (e) { toast(e.message, 'err') }
    setBusy(false)
  }
  return (
    <li className="lrow">
      <div className="lmain">
        <Link to={link.token}><b>{link.repo}</b></Link>
        <span className="muted small">{on.length ? on.map((e) => e[1]).join(' · ') : 'No notifications'}{link.branches ? ` · branches: ${link.branches}` : ''}</span>
      </div>
      <span />
      <div className="acts">
        <button className="btn ghost" disabled={!canEdit || busy} onClick={refresh}>{busy ? 'Refreshing…' : 'Refresh'}</button>
        <Link className="btn" to={link.token}>Details</Link>
      </div>
    </li>
  )
}

export default function GitHub() {
  const { guildId, manager, down } = useOutletContext()
  const nav = useNavigate()
  const toast = useToast()
  const [tab, setTab] = useState(manager ? 'all' : 'mine')
  const [links, setLinks] = useState(null)
  const [err, setErr] = useState(null)
  const [repo, setRepo] = useState('')
  const [adding, setAdding] = useState(false)
  const load = useCallback(() => api.github(guildId, tab === 'mine').then(setLinks).catch(setErr), [guildId, tab])
  useEffect(() => { setLinks(null); load() }, [load])

  const add = async () => {
    setAdding(true)
    try {
      const d = await api.githubRegister(guildId, repo)
      toast(`${d.repo} linked`)
      nav(`/g/${guildId}/github/${d.token}`)
    } catch (e) { toast(e.message, 'err') }
    setAdding(false)
  }

  if (err) return <ErrorScreen code={err.status} message={err.message} />
  return (
    <div className="pad wide">
      <h1>GitHub</h1>
      <section className="card">
        <h2>Link a repository</h2>
        <p className="muted small">Raptor creates a forum thread with the repository's README. You'll then get the webhook URL and secret to paste into GitHub. The repository must be public.</p>
        <div className="bar">
          <input className="in" placeholder="owner/repo" value={repo} onChange={(e) => setRepo(e.target.value.trim())}
            onKeyDown={(e) => e.key === 'Enter' && repo && !adding && !down && add()} />
          <button className="btn discord" disabled={!repo || adding || down} onClick={add}>{adding ? 'Linking…' : 'Link repository'}</button>
        </div>
      </section>
      {manager && <div className="tabs">
        <button className={tab === 'all' ? 'on' : ''} onClick={() => setTab('all')}>All repositories</button>
        <button className={tab === 'mine' ? 'on' : ''} onClick={() => setTab('mine')}>My repositories</button>
      </div>}
      {!manager && <p className="muted">These are the repositories you linked yourself.</p>}
      {!links ? <p className="muted">Loading…</p> : links.length === 0 ? (
        <div className="empty"><b>No linked repositories</b><p className="muted">Link your first repository above, or run <code>/github register</code> in Discord.</p></div>
      ) : (
        <ul className="list">{links.map((l) => <Row key={l.token} link={l} guildId={guildId} canEdit={!down} />)}</ul>
      )}
    </div>
  )
}
