import { Link, useOutletContext } from 'react-router-dom'
import { MODULES } from '../modules'

export default function Overview() {
  const { guild } = useOutletContext()
  if (!guild) return <div className="pad muted">Loading…</div>
  const icon = guild.icon && `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png?size=96`
  return (
    <div className="pad">
      <div className="ghead">{icon ? <img src={icon} alt="" /> : <span className="gi">{guild.name[0]}</span>}
        <div><h1>{guild.name}</h1><p className="muted">{guild.member_count != null ? `${guild.member_count.toLocaleString('en-US')} members` : 'Server managed by Raptor'}</p></div></div>
      <div className="grid sm">
        {MODULES.filter((m) => m.to).map((m) => <Link key={m.to} className="stat" to={m.to}><b>{m.label}</b>{m.blurb}</Link>)}
      </div>
    </div>
  )
}
