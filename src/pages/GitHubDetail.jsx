import { useEffect, useState } from 'react'
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom'
import { api } from '../services/api'
import { useToast, ErrorScreen } from '../components/ui'
import { Loading, Toggle } from '../components/form'
import { EVENTS } from '../githubEvents'

const Copy = ({ text, label }) => {
  const toast = useToast()
  return <button className="btn ghost" onClick={() => navigator.clipboard.writeText(text).then(() => toast(`${label} copied`))}>Copy</button>
}

export default function GitHubDetail() {
  const { guildId, down } = useOutletContext()
  const { token } = useParams()
  const nav = useNavigate()
  const toast = useToast()
  const [d, setD] = useState(null)
  const [err, setErr] = useState(null)
  const [ev, setEv] = useState({})
  const [branches, setBranches] = useState('')
  const [name, setName] = useState('')
  const [secret, setSecret] = useState(null)
  const [busy, setBusy] = useState('')
  const [ref, setRef] = useState('')

  useEffect(() => {
    api.githubDetail(guildId, token).then((x) => { setD(x); setEv(x.events); setBranches(x.branches); setName(x.thread.name || '') }).catch(setErr)
  }, [guildId, token])

  const act = async (key, fn, ok) => {
    setBusy(key)
    try { const r = await fn(); if (ok) toast(ok); return r } catch (e) { toast(e.message, 'err') } finally { setBusy('') }
  }
  if (err) return <ErrorScreen code={err.status} message={err.message} />
  if (!d) return <Loading />
  const off = down || !!busy
  const live = d.thread.exists
  const reconnect = async (thread) => {
    const r = await act('reconnect', () => api.githubReconnect(guildId, token, thread))
    if (!r) return
    setD({ ...d, thread: r.thread }); setName(r.thread.name || ''); setRef('')
    toast({ ok: 'The thread is already connected', unarchived: 'Thread unarchived', relinked: 'Thread reconnected' }[r.status])
  }
  const ghEvents = EVENTS.filter(([k]) => ev[k]).map((e) => e[2])
  const dirty = JSON.stringify(ev) !== JSON.stringify(d.events) || branches !== d.branches

  return (
    <div className="pad">
      <Link to={`/g/${guildId}/github`} className="muted small">← All repositories</Link>
      <h1><a href={d.github_url} target="_blank" rel="noreferrer">{d.repo}</a></h1>
      <p className="muted">Linked by {d.author_name || `user ${d.author_id}`} · {d.thread.exists
        ? <a href={d.thread.url} target="_blank" rel="noreferrer">Open the thread in Discord</a> : 'thread not found'}</p>

      <section className="card">
        <h2>Thread {live ? <span className={'chip ' + (d.thread.archived ? '' : 'ok')}>{d.thread.archived ? 'Archived' : d.thread.archived === false ? 'Active' : 'Unknown'}</span> : <span className="chip bad">Not found</span>}</h2>
        {!live && <div className="notice err">Raptor can't find this thread, so it was probably deleted. If it still exists, try to reconnect it automatically, or paste its link below.</div>}
        {live && d.thread.archived && <div className="notice">Discord archived this thread because it was inactive. Raptor unarchives it when it posts, but you can do it now.</div>}
        {(!live || d.thread.archived) && <div><button className="btn discord" disabled={off} onClick={() => reconnect()}>
          {busy === 'reconnect' ? 'Working…' : live ? 'Unarchive thread' : 'Try to reconnect automatically'}</button></div>}
        <details className="reconnect" open={!live}>
          <summary>Connect to a different thread</summary>
          <p className="muted small">In Discord: right-click the thread &gt; Copy Link. It must be a post of this server's repository forum.</p>
          <div className="bar">
            <input className="in" placeholder="https://discord.com/channels/… or thread ID" value={ref} onChange={(e) => setRef(e.target.value)} aria-label="Thread link or ID" />
            <button className="btn ghost" disabled={off || !ref.trim()} onClick={() => reconnect(ref.trim())}>Reconnect to this thread</button>
          </div>
        </details>
        <div className="bar">
          <button className="btn" disabled={off || !live} onClick={() => act('refresh', () => api.githubRefresh(guildId, token), "Thread's main message refreshed")}>
            {busy === 'refresh' ? 'Refreshing…' : 'Refresh main message'}</button>
          <button className="btn ghost" disabled={off || !live} onClick={() => act('test', () => api.githubTest(guildId, token), 'Test notification sent')}>
            {busy === 'test' ? 'Sending…' : 'Send test notification'}</button>
        </div>
        <p className="muted small">Refreshing re-reads the README from GitHub and rewrites the first message of the thread.</p>
        <div className="bar">
          <input className="in" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} aria-label="Thread name" />
          <button className="btn ghost" disabled={off || !live || !name.trim() || name === d.thread.name}
            onClick={async () => { const r = await act('rename', () => api.githubRename(guildId, token, name.trim()), 'Thread renamed'); r && setD({ ...d, thread: { ...d.thread, name: r.name } }) }}>Rename thread</button>
        </div>
      </section>

      <section className="card">
        <h2>Notifications</h2>
        {EVENTS.map(([k, label]) => <Toggle key={k} label={label} checked={ev[k]} onChange={(v) => setEv({ ...ev, [k]: v })} />)}
        <label className="f"><span>Push branches</span>
          <input className="in" maxLength={200} value={branches} placeholder="All branches (or e.g. main, release/*)" onChange={(e) => setBranches(e.target.value)} />
          <small className="muted">Comma-separated. Wildcards allowed. Only applies to commits.</small></label>
        <div><button className="btn discord" disabled={off || !dirty}
          onClick={async () => { const r = await act('save', () => api.githubSave(guildId, { token, events: ev, branches: branches.trim() }), 'Settings saved'); r && setD({ ...d, events: r.events, branches: r.branches }) }}>
          {busy === 'save' ? 'Saving…' : 'Save changes'}</button></div>
      </section>

      <section className="card">
        <h2>GitHub webhook</h2>
        <p className="muted small">In the repository: Settings → Webhooks → Add webhook.</p>
        <div className="kv"><span>Payload URL</span><code>{d.webhook_url}</code><Copy text={d.webhook_url} label="URL" /></div>
        <div className="kv"><span>Content type</span><code>application/json</code></div>
        <div className="kv"><span>Events</span><span className="tpls">{ghEvents.length ? ghEvents.map((e) => <code key={e}>{e}</code>) : <em className="muted">none selected</em>}</span></div>
        <div className="kv"><span>Secret</span>
          {secret ? <><code className="secret">{secret}</code><Copy text={secret} label="Secret" /><button className="btn ghost" onClick={() => setSecret(null)}>Hide</button></>
            : <button className="btn ghost" disabled={off} onClick={async () => { const r = await act('secret', () => api.githubSecret(guildId, token)); r && setSecret(r.secret) }}>{busy === 'secret' ? 'Loading…' : 'Reveal secret'}</button>}
        </div>
        <div><button className="btn danger" disabled={off} onClick={async () => {
          if (!confirm('Generate a new secret?\nGitHub deliveries will be rejected until you paste the new secret into the repository webhook.')) return
          const r = await act('regen', () => api.githubRegenSecret(guildId, token), 'New secret generated'); r && setSecret(r.secret)
        }}>Regenerate secret</button></div>
      </section>

      <section className="card">
        <h2>Danger zone</h2>
        <p className="muted small">Deleting removes the link and its Discord thread. Remember to delete the webhook on GitHub too.</p>
        <div><button className="btn danger" disabled={off} onClick={async () => {
          if (!confirm(`Unlink ${d.repo}? Its Discord thread will be deleted.`)) return
          const r = await act('del', () => api.githubDelete(guildId, token), 'Repository unlinked'); r && nav(`/g/${guildId}/github`)
        }}>Delete link and thread</button></div>
      </section>
    </div>
  )
}
