import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { api } from '../services/api'
import { useToast, ErrorScreen } from '../components/ui'
import { Field, Loading } from '../components/form'

export default function Commands() {
  const { guildId, down } = useOutletContext()
  const toast = useToast()
  const [data, setData] = useState(null)
  const [err, setErr] = useState(null)
  const [prefix, setPrefix] = useState('')
  const [form, setForm] = useState({ name: '', response: '' })
  const apply = (d) => { setData(d); setPrefix(d.prefix) }
  useEffect(() => { api.commands(guildId).then(apply).catch(setErr) }, [guildId])
  const run = async (fn, ok) => { try { apply(await fn()); toast(ok) } catch (e) { toast(e.message, 'err') } }
  if (err) return <ErrorScreen code={err.status} message={err.message} />
  if (!data) return <Loading />
  return (
    <div className="pad">
      <h1>Commands</h1>
      <p className="muted">Custom text commands anyone can run. Placeholders: <code>{'{user}'}</code> <code>{'{username}'}</code> <code>{'{server}'}</code> <code>{'{count}'}</code></p>
      <section className="card">
        <h2>Prefix</h2>
        <div className="bar"><input className="in num" maxLength={3} value={prefix} onChange={(e) => setPrefix(e.target.value)} />
          <button className="btn ghost" disabled={down || prefix === data.prefix} onClick={() => run(() => api.commandPrefix(guildId, prefix), 'Prefix saved')}>Save prefix</button></div>
      </section>
      <section className="card">
        <h2>{data.commands.some((c) => c.name === form.name.toLowerCase()) ? 'Edit command' : 'New command'}</h2>
        <Field label="Name" hint={`Members type ${data.prefix}${form.name.toLowerCase() || 'name'}`}><input className="in" maxLength={32} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
        <Field label="Response"><textarea className="in" rows={3} maxLength={2000} value={form.response} onChange={(e) => setForm({ ...form, response: e.target.value })} /></Field>
        <div><button className="btn discord" disabled={down || !form.name || !form.response} onClick={() => run(() => api.commandSave(guildId, form), 'Command saved').then(() => setForm({ name: '', response: '' }))}>Save command</button></div>
      </section>
      {data.commands.length === 0 ? <div className="empty"><b>No commands yet</b><p className="muted">Create your first command above.</p></div> : (
        <ul className="list">{data.commands.map((c) => (
          <li key={c.name} className="lrow cmd">
            <div className="lmain"><b>{data.prefix}{c.name}</b><span className="muted small clip">{c.response}</span></div>
            <div className="acts">
              <button className="btn ghost" onClick={() => setForm(c)}>Edit</button>
              <button className="btn danger" disabled={down} onClick={() => confirm(`Delete ${data.prefix}${c.name}?`) && run(() => api.commandDelete(guildId, c.name), 'Command deleted')}>Delete</button>
            </div>
          </li>))}
        </ul>)}
    </div>
  )
}
