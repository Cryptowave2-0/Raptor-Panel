import { useEffect, useState } from 'react'
import { api } from '../services/api'
import { useToast } from './ui'

export function useMeta(guildId) {
  const [meta, setMeta] = useState({ channels: [], roles: [] })
  const toast = useToast()
  useEffect(() => { api.meta(guildId).then(setMeta).catch((e) => toast(e.message, 'err')) }, [guildId])
  return meta
}

// Loads settings once, keeps them in local state, saves with one POST.
export function useSettings(fetcher, saver, deps) {
  const toast = useToast()
  const [s, setS] = useState(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => { setS(null); fetcher().then(setS).catch((e) => toast(e.message, 'err')) }, deps)
  const save = async () => {
    setBusy(true)
    try { setS(await saver(s)); toast('Settings saved') } catch (e) { toast(e.message, 'err') }
    setBusy(false)
  }
  return [s, (p) => setS((x) => ({ ...x, ...p })), save, busy]
}

export const Toggle = ({ label, hint, checked, onChange }) => (
  <label className="sw">
    <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
    <span className="knob" />
    <span><b>{label}</b>{hint && <small>{hint}</small>}</span>
  </label>
)
export const Field = ({ label, hint, children }) => (
  <label className="f"><span>{label}</span>{children}{hint && <small className="muted">{hint}</small>}</label>
)
export const ChannelSelect = ({ value, onChange, channels }) => (
  <select className="in" value={value || ''} onChange={(e) => onChange(e.target.value || null)}>
    <option value="">None</option>
    {channels.map((c) => <option key={c.id} value={c.id}>#{c.name}</option>)}
  </select>
)
export const RoleSelect = ({ value, onChange, roles, none = 'None' }) => (
  <select className="in" value={value || ''} onChange={(e) => onChange(e.target.value || null)}>
    <option value="">{none}</option>
    {roles.map((r) => <option key={r.id} value={r.id}>@{r.name}</option>)}
  </select>
)
export const SaveBar = ({ onSave, busy, down }) => (
  <div className="savebar"><button className="btn discord" disabled={busy || down} onClick={onSave}>{busy ? 'Saving…' : 'Save changes'}</button></div>
)
export const Loading = () => <div className="pad muted">Loading…</div>
