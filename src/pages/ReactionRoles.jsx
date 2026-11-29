import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { api } from '../services/api'
import { useToast, ErrorScreen } from '../components/ui'
import { useMeta, Field, ChannelSelect, RoleSelect, Loading } from '../components/form'

export default function ReactionRoles() {
  const { guildId, down } = useOutletContext()
  const toast = useToast()
  const meta = useMeta(guildId)
  const [list, setList] = useState(null)
  const [err, setErr] = useState(null)
  const [f, setF] = useState({ channel_id: '', message_id: '', emoji: '', role_id: '' })
  useEffect(() => { api.reactionRoles(guildId).then(setList).catch(setErr) }, [guildId])
  const run = async (fn, ok) => { try { setList(await fn()); toast(ok); return true } catch (e) { toast(e.message, 'err') } }
  if (err) return <ErrorScreen code={err.status} message={err.message} />
  if (!list) return <Loading />
  return (
    <div className="pad">
      <h1>Reaction roles</h1>
      <p className="muted">Members get a role when they react to a message, and lose it when they remove the reaction. Raptor adds the first reaction itself.</p>
      <section className="card">
        <h2>New reaction role</h2>
        <div className="two">
          <Field label="Channel of the message"><ChannelSelect value={f.channel_id} channels={meta.channels} onChange={(v) => setF({ ...f, channel_id: v || '' })} /></Field>
          <Field label="Message ID" hint="Right-click the message > Copy Message ID (Developer Mode on)."><input className="in" inputMode="numeric" value={f.message_id} onChange={(e) => setF({ ...f, message_id: e.target.value.trim() })} /></Field>
          <Field label="Emoji" hint="Paste a standard emoji, or a custom one like <:name:123>."><input className="in" value={f.emoji} onChange={(e) => setF({ ...f, emoji: e.target.value })} /></Field>
          <Field label="Role"><RoleSelect value={f.role_id} roles={meta.roles} none="Choose a role" onChange={(v) => setF({ ...f, role_id: v || '' })} /></Field>
        </div>
        <div><button className="btn discord" disabled={down || !f.channel_id || !f.message_id || !f.emoji || !f.role_id}
          onClick={async () => (await run(() => api.reactionRoleAdd(guildId, f), 'Reaction role added')) && setF({ ...f, message_id: '', emoji: '' })}>Add reaction role</button></div>
      </section>
      {list.length === 0 ? <div className="empty"><b>No reaction roles yet</b></div> : (
        <ul className="list">{list.map((r) => (
          <li key={r.id} className="lrow cmd">
            <div className="lmain"><b>{r.emoji} → @{r.role_name || 'deleted role'}</b>
              <a className="small" href={r.jump_url} target="_blank" rel="noreferrer">#{r.channel_name || 'unknown'} · message {r.message_id}</a></div>
            <div className="acts"><button className="btn danger" disabled={down} onClick={() => confirm('Remove this reaction role?') && run(() => api.reactionRoleDelete(guildId, r.id), 'Reaction role removed')}>Remove</button></div>
          </li>))}
        </ul>)}
    </div>
  )
}
