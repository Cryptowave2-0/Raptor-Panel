import { useOutletContext } from 'react-router-dom'
import { api } from '../services/api'
import { useMeta, useSettings, Toggle, Field, ChannelSelect, RoleSelect, SaveBar, Loading } from '../components/form'
import EmbedPreview, { emptyMsg } from '../components/EmbedPreview'

const preview = (t) => ({ ...emptyMsg(), content: (t || '').replace('{user}', '@NewMember').replace('{username}', 'NewMember').replace('{server}', 'Your server').replace('{count}', '1,284'), embed: { ...emptyMsg().embed, color: '' } })

export default function Welcome() {
  const { guildId, down } = useOutletContext()
  const meta = useMeta(guildId)
  const [s, set, save, busy] = useSettings(() => api.welcome(guildId), (v) => api.welcomeSave(guildId, v), [guildId])
  if (!s) return <Loading />
  return (
    <div className="pad">
      <h1>Welcome</h1>
      <p className="muted">Greet new members, say goodbye, and give a role automatically. Placeholders: <code>{'{user}'}</code> <code>{'{username}'}</code> <code>{'{server}'}</code> <code>{'{count}'}</code></p>
      <section className="card">
        <h2>Welcome message</h2>
        <Toggle label="Send a welcome message" checked={s.welcome_enabled} onChange={(v) => set({ welcome_enabled: v })} />
        <Field label="Channel"><ChannelSelect value={s.welcome_channel_id} channels={meta.channels} onChange={(v) => set({ welcome_channel_id: v })} /></Field>
        <Field label="Message"><textarea className="in" rows={3} maxLength={1000} value={s.welcome_message} onChange={(e) => set({ welcome_message: e.target.value })} /></Field>
        <EmbedPreview msg={preview(s.welcome_message)} />
      </section>
      <section className="card">
        <h2>Goodbye message</h2>
        <Toggle label="Send a goodbye message" checked={s.goodbye_enabled} onChange={(v) => set({ goodbye_enabled: v })} />
        <Field label="Channel"><ChannelSelect value={s.goodbye_channel_id} channels={meta.channels} onChange={(v) => set({ goodbye_channel_id: v })} /></Field>
        <Field label="Message"><textarea className="in" rows={2} maxLength={1000} value={s.goodbye_message} onChange={(e) => set({ goodbye_message: e.target.value })} /></Field>
      </section>
      <section className="card">
        <h2>Auto-role</h2>
        <Field label="Role given to every new member" hint="The role must be below Raptor's highest role.">
          <RoleSelect value={s.autorole_id} roles={meta.roles} none="No auto-role" onChange={(v) => set({ autorole_id: v })} />
        </Field>
      </section>
      <SaveBar onSave={save} busy={busy} down={down} />
    </div>
  )
}
