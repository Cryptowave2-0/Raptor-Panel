import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { api } from '../services/api'
import { ErrorScreen } from '../components/ui'
import { Loading } from '../components/form'

const sum = (a, k) => a.reduce((t, d) => t + d[k], 0)
const fmt = (n) => n.toLocaleString('en-US')

function Bars({ data, k, color, label }) {
  const max = Math.max(1, ...data.map((d) => d[k])), w = 600, h = 140, bw = w / data.length
  return (
    <figure className="chart">
      <figcaption>{label}</figcaption>
      <svg viewBox={`0 0 ${w} ${h + 18}`} role="img" aria-label={`${label} per day`}>
        {data.map((d, i) => {
          const bh = (d[k] / max) * h
          return <rect key={d.day} x={i * bw + 1} y={h - bh} width={Math.max(1, bw - 2)} height={bh} rx="2" fill={color}><title>{`${d.day}: ${fmt(d[k])}`}</title></rect>
        })}
        <text x="0" y={h + 14} className="ax">{data[0].day}</text>
        <text x={w} y={h + 14} className="ax" textAnchor="end">{data[data.length - 1].day}</text>
      </svg>
    </figure>
  )
}

export default function Analytics() {
  const { guildId } = useOutletContext()
  const [days, setDays] = useState(30)
  const [d, setD] = useState(null)
  const [err, setErr] = useState(null)
  useEffect(() => { setD(null); api.analytics(guildId, days).then(setD).catch(setErr) }, [guildId, days])
  if (err) return <ErrorScreen code={err.status} message={err.message} />
  return (
    <div className="pad wide">
      <div className="row"><h1>Analytics</h1>
        <select className="in auto" value={days} onChange={(e) => setDays(+e.target.value)}>
          <option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option>
        </select></div>
      {!d ? <Loading /> : <>
        <div className="grid sm">
          <div className="stat"><b>{d.member_count != null ? fmt(d.member_count) : '–'}</b>members now</div>
          <div className="stat"><b>{fmt(sum(d.days, 'joins') - sum(d.days, 'leaves'))}</b>net member change</div>
          <div className="stat"><b>{fmt(sum(d.days, 'messages'))}</b>messages sent</div>
        </div>
        <Bars data={d.days} k="messages" color="var(--amber)" label="Messages per day" />
        <Bars data={d.days} k="joins" color="var(--green)" label="Members joined per day" />
        <Bars data={d.days} k="leaves" color="var(--red)" label="Members left per day" />
        <p className="muted small">{d.since ? `Counting since ${d.since}.` : 'No data collected yet.'} Bots and direct messages are not counted.</p>
      </>}
    </div>
  )
}
