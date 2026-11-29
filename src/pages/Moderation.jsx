import { useOutletContext } from 'react-router-dom'
import { api } from '../services/api'
import { useMeta, useSettings, Toggle, Field, ChannelSelect, SaveBar, Loading } from '../components/form'

export default function Moderation() {
  const { guildId, down } = useOutletContext()
  const meta = useMeta(guildId)
  const [s, set, save, busy] = useSettings(() => api.moderation(guildId), (v) => api.moderationSave(guildId, v), [guildId])
  if (!s) return <Loading />
  const toggleRole = (id) => set({ exempt_role_ids: s.exempt_role_ids.includes(id) ? s.exempt_role_ids.filter((x) => x !== id) : [...s.exempt_role_ids, id] })
  return (
    <div className="pad">
      <h1>Moderation</h1>
      <p className="muted">Raptor removes messages that break these rules. Members with Administrator or Manage Messages are never affected.</p>
      <section className="card">
        <Toggle label="Enable auto-moderation" checked={s.enabled} onChange={(v) => set({ enabled: v })} />
      </section>
      <section className="card">
        <h2>Rules</h2>
        <Toggle label="Block Discord invites" hint="discord.gg/… links" checked={s.block_invites} onChange={(v) => set({ block_invites: v })} />
        <Toggle label="Block all links" checked={s.block_links} onChange={(v) => set({ block_links: v })} />
        <Toggle label="Block spam" hint="Too many messages in 5 seconds" checked={s.spam_enabled} onChange={(v) => set({ spam_enabled: v })} />
        {s.spam_enabled && <Field label="Messages allowed per 5 seconds"><input className="in num" type="number" min={3} max={20} value={s.spam_limit} onChange={(e) => set({ spam_limit: e.target.value })} /></Field>}
        <Field label="Maximum mentions per message" hint="0 turns this rule off."><input className="in num" type="number" min={0} max={50} value={s.max_mentions} onChange={(e) => set({ max_mentions: e.target.value })} /></Field>
        <Field label="Blocked words" hint="One per line. Whole words only, case-insensitive.">
          <textarea className="in" rows={4} value={s.blocked_words.join('\n')} onChange={(e) => set({ blocked_words: e.target.value.split('\n') })} />
        </Field>
      </section>
      <section className="card">
        <h2>Action</h2>
        <Field label="When a rule is broken">
          <select className="in" value={s.action} onChange={(e) => set({ action: e.target.value })}>
            <option value="delete">Delete the message</option>
            <option value="timeout">Delete the message and time out the member</option>
          </select>
        </Field>
        {s.action === 'timeout' && <Field label="Timeout length (minutes)"><input className="in num" type="number" min={1} max={40320} value={s.timeout_minutes} onChange={(e) => set({ timeout_minutes: e.target.value })} /></Field>}
        <Field label="Log channel" hint="Raptor posts each removed message here."><ChannelSelect value={s.log_channel_id} channels={meta.channels} onChange={(v) => set({ log_channel_id: v })} /></Field>
      </section>
      <section className="card">
        <h2>Exempt roles</h2>
        <div className="tpls">{meta.roles.map((r) => (
          <button key={r.id} className={'chip tog ' + (s.exempt_role_ids.includes(r.id) ? 'ok' : '')} aria-pressed={s.exempt_role_ids.includes(r.id)} onClick={() => toggleRole(r.id)}>@{r.name}</button>
        ))}</div>
      </section>
      <SaveBar onSave={save} busy={busy} down={down} />
    </div>
  )
}
