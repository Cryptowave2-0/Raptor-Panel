import { useEffect, useRef, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { api, store } from '../services/api'
import { useToast } from '../components/ui'
import EmbedPreview, { emptyMsg } from '../components/EmbedPreview'

const hexToInt = (h) => parseInt(h.replace('#', ''), 16)
// JSON compatible Discord/Discohook : { content, embeds:[{...color:int}], components }
export const toDiscord = (m) => {
  const e = m.embed, clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v && (!Array.isArray(v) || v.length)))
  const embed = clean({ title: e.title, description: e.description, url: e.url, color: hexToInt(e.color),
    author: e.author.name ? clean(e.author) : undefined, thumbnail: e.thumbnail ? { url: e.thumbnail } : undefined,
    image: e.image ? { url: e.image } : undefined, footer: e.footer ? { text: e.footer } : undefined, fields: e.fields })
  const btns = m.buttons.filter((b) => b.label && b.url).map((b) => ({ type: 2, style: 5, label: b.label, url: b.url }))
  return clean({ content: m.content, embeds: Object.keys(embed).length > 1 ? [embed] : undefined, components: btns.length ? [{ type: 1, components: btns }] : undefined })
}
const fromDiscord = (j) => {
  const m = emptyMsg(), e = j.embeds?.[0] || {}
  m.content = j.content || ''
  m.embed = { ...m.embed, title: e.title || '', description: e.description || '', url: e.url || '', color: e.color != null ? '#' + e.color.toString(16).padStart(6, '0') : m.embed.color,
    author: { name: e.author?.name || '', icon_url: e.author?.icon_url || '' }, thumbnail: e.thumbnail?.url || '', image: e.image?.url || '', footer: e.footer?.text || '', fields: e.fields || [] }
  m.buttons = (j.components?.[0]?.components || []).map((b) => ({ label: b.label, url: b.url }))
  return m
}

const F = ({ label, children }) => <label className="f"><span>{label}</span>{children}</label>

export default function Messages() {
  const { guildId, down } = useOutletContext()
  const toast = useToast()
  const [msg, setMsg] = useState(emptyMsg)
  const [meta, setMeta] = useState({ channels: [], roles: [] })
  const [channel, setChannel] = useState(() => store.get('lastChannel:' + guildId) || '')
  const [target, setTarget] = useState('')     // link/ID of the message being edited
  const [editing, setEditing] = useState(null) // {channel, message}
  const [tpls, setTpls] = useState(() => store.get('templates') || [])
  const [busy, setBusy] = useState(false)
  const file = useRef()
  useEffect(() => { api.meta(guildId).then(setMeta).catch((e) => toast(e.message, 'err')) }, [guildId])

  const set = (k, v) => setMsg((m) => ({ ...m, embed: { ...m.embed, [k]: v } }))
  const setField = (i, p) => set('fields', msg.embed.fields.map((f, j) => (j === i ? { ...f, ...p } : f)))
  const setBtn = (i, p) => setMsg((m) => ({ ...m, buttons: m.buttons.map((b, j) => (j === i ? { ...b, ...p } : b)) }))
  const pickChannel = (v) => { setChannel(v); store.set('lastChannel:' + guildId, v) }

  const send = async () => {
    setBusy(true)
    try {
      if (editing) await api.editMessage(guildId, { channel_id: editing.channel, message_id: editing.message, message: toDiscord(msg) })
      else await api.sendMessage(guildId, { channel_id: channel, message: toDiscord(msg) })
      toast(editing ? 'Message updated' : 'Message sent')
    } catch (e) { toast(e.message, 'err') }
    setBusy(false)
  }
  const load = async () => {
    const m = target.match(/channels\/\d+\/(\d+)\/(\d+)/)
    if (!m) return toast('Paste the full message link (right-click > Copy Message Link).', 'err')
    try { setMsg(fromDiscord(await api.loadMessage(guildId, m[1], m[2]))); setEditing({ channel: m[1], message: m[2] }); toast('Message loaded') }
    catch (e) { toast(e.message, 'err') }
  }
  const saveTpl = () => { const name = prompt('Template name?'); if (!name) return; const n = [...tpls.filter((t) => t.name !== name), { name, msg }]; setTpls(n); store.set('templates', n); toast('Template saved') }
  const exportJson = () => { navigator.clipboard.writeText(JSON.stringify(toDiscord(msg), null, 2)); toast('JSON copied') }
  const importJson = async (f) => { try { setMsg(fromDiscord(JSON.parse(await f.text()))); toast('JSON imported') } catch { toast('Invalid JSON file.', 'err') } }
  const ready = (channel || editing) && !down && !busy

  return (
    <div className="studio">
      <section className="edit">
        <h1>{editing ? 'Edit a message' : 'New message'}</h1>
        <div className="bar">
          <input className="in" placeholder="Link to a message the bot already sent" value={target} onChange={(e) => setTarget(e.target.value)} />
          <button className="btn ghost" onClick={load}>Load</button>
          {editing && <button className="btn ghost" onClick={() => { setEditing(null); setMsg(emptyMsg()) }}>Cancel</button>}
        </div>
        <F label="Message text"><textarea className="in" rows={2} value={msg.content} onChange={(e) => setMsg({ ...msg, content: e.target.value })} /></F>
        <div className="two">
          <F label="Title"><input className="in" value={msg.embed.title} onChange={(e) => set('title', e.target.value)} /></F>
          <F label="Color"><input className="in color" type="color" value={msg.embed.color} onChange={(e) => set('color', e.target.value)} /></F>
        </div>
        <F label="Description"><textarea className="in" rows={4} value={msg.embed.description} onChange={(e) => set('description', e.target.value)} /></F>
        <div className="two">
          <F label="Title link"><input className="in" value={msg.embed.url} onChange={(e) => set('url', e.target.value)} /></F>
          <F label="Footer"><input className="in" value={msg.embed.footer} onChange={(e) => set('footer', e.target.value)} /></F>
          <F label="Author"><input className="in" value={msg.embed.author.name} onChange={(e) => set('author', { ...msg.embed.author, name: e.target.value })} /></F>
          <F label="Author icon (URL)"><input className="in" value={msg.embed.author.icon_url} onChange={(e) => set('author', { ...msg.embed.author, icon_url: e.target.value })} /></F>
          <F label="Thumbnail (URL)"><input className="in" value={msg.embed.thumbnail} onChange={(e) => set('thumbnail', e.target.value)} /></F>
          <F label="Image (URL)"><input className="in" value={msg.embed.image} onChange={(e) => set('image', e.target.value)} /></F>
        </div>
        <h2>Fields</h2>
        {msg.embed.fields.map((f, i) => (
          <div className="frow" key={i}>
            <input className="in" placeholder="Name" value={f.name} onChange={(e) => setField(i, { name: e.target.value })} />
            <input className="in" placeholder="Value" value={f.value} onChange={(e) => setField(i, { value: e.target.value })} />
            <label className="chk"><input type="checkbox" checked={!!f.inline} onChange={(e) => setField(i, { inline: e.target.checked })} />Inline</label>
            <button className="btn ghost" onClick={() => set('fields', msg.embed.fields.filter((_, j) => j !== i))}>Remove</button>
          </div>
        ))}
        <button className="btn ghost" disabled={msg.embed.fields.length >= 25} onClick={() => set('fields', [...msg.embed.fields, { name: '', value: '', inline: true }])}>Add a field</button>
        <h2>Link buttons</h2>
        {msg.buttons.map((b, i) => (
          <div className="frow" key={i}>
            <input className="in" placeholder="Button label" value={b.label} onChange={(e) => setBtn(i, { label: e.target.value })} />
            <input className="in" placeholder="https://…" value={b.url || ''} onChange={(e) => setBtn(i, { url: e.target.value })} />
            <button className="btn ghost" onClick={() => setMsg({ ...msg, buttons: msg.buttons.filter((_, j) => j !== i) })}>Remove</button>
          </div>
        ))}
        <button className="btn ghost" disabled={msg.buttons.length >= 5} onClick={() => setMsg({ ...msg, buttons: [...msg.buttons, { label: '', url: '' }] })}>Add a button</button>
      </section>

      <section className="side">
        <div className="sticky">
          <EmbedPreview msg={msg} />
          {!editing && (
            <F label="Channel">
              <select className="in" value={channel} onChange={(e) => pickChannel(e.target.value)}>
                <option value="">Choose a channel</option>
                {meta.channels.map((c) => <option key={c.id} value={c.id}>#{c.name}</option>)}
              </select>
            </F>
          )}
          <button className="btn discord big" disabled={!ready} onClick={send}>{editing ? 'Update message' : 'Send message'}</button>
          <div className="bar">
            <button className="btn ghost" onClick={saveTpl}>Save as template</button>
            <button className="btn ghost" onClick={exportJson}>Export JSON</button>
            <button className="btn ghost" onClick={() => file.current.click()}>Import JSON</button>
            <input ref={file} type="file" accept="application/json" hidden onChange={(e) => e.target.files[0] && importJson(e.target.files[0])} />
          </div>
          {tpls.length > 0 && <div className="tpls">{tpls.map((t) => (
            <span key={t.name} className="chip tog" onClick={() => setMsg(t.msg)}>{t.name}
              <button aria-label={`Delete ${t.name}`} onClick={(e) => { e.stopPropagation(); const n = tpls.filter((x) => x !== t); setTpls(n); store.set('templates', n) }}>×</button></span>
          ))}</div>}
        </div>
      </section>
    </div>
  )
}
