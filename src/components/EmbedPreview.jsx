const md = (s = '') => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>')
  .replace(/`(.+?)`/g, '<code>$1</code>').replace(/\n/g, '<br/>')
const H = ({ s }) => <span dangerouslySetInnerHTML={{ __html: md(s) }} />

export const emptyMsg = () => ({ content: '', embed: { title: '', description: '', url: '', color: '#e9b44c', author: { name: '', icon_url: '' }, thumbnail: '', image: '', footer: '', fields: [] }, buttons: [] })

export default function EmbedPreview({ msg }) {
  const e = msg.embed
  const has = e.title || e.description || e.fields.length || e.author.name || e.image || e.footer
  return (
    <div className="dmsg">
      <div className="dav">R</div>
      <div className="dbody">
        <div className="dhead"><b>Raptor</b><span className="dtag">BOT</span><span className="dtime">today</span></div>
        {msg.content && <div className="dtext"><H s={msg.content} /></div>}
        {has && (
          <div className="demb" style={{ borderLeftColor: e.color }}>
            <div className="demb-main">
              {e.author.name && <div className="dauth">{e.author.icon_url && <img src={e.author.icon_url} alt="" />}{e.author.name}</div>}
              {e.title && <div className="dtitle">{e.url ? <a href={e.url} onClick={(x) => x.preventDefault()}>{e.title}</a> : e.title}</div>}
              {e.description && <div className="ddesc"><H s={e.description} /></div>}
              {e.fields.length > 0 && (
                <div className="dfields">
                  {e.fields.map((f, i) => <div key={i} className={f.inline ? 'df inl' : 'df'}><b>{f.name}</b><div><H s={f.value} /></div></div>)}
                </div>
              )}
              {e.image && <img className="dimg" src={e.image} alt="" />}
              {e.footer && <div className="dfoot">{e.footer}</div>}
            </div>
            {e.thumbnail && <img className="dthumb" src={e.thumbnail} alt="" />}
          </div>
        )}
        {msg.buttons.length > 0 && <div className="dbtns">{msg.buttons.filter((b) => b.label).map((b, i) => <span key={i} className="dbtn">{b.label} ↗</span>)}</div>}
      </div>
    </div>
  )
}
