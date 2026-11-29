import { createContext, useContext, useState, useCallback } from 'react'
const T = createContext(null)
export const useToast = () => useContext(T)
export function ToastProvider({ children }) {
  const [items, set] = useState([])
  const push = useCallback((text, kind = 'ok') => {
    const id = Math.random()
    set((x) => [...x, { id, text, kind }])
    setTimeout(() => set((x) => x.filter((i) => i.id !== id)), 3500)
  }, [])
  return (
    <T.Provider value={push}>
      {children}
      <div className="toasts" role="status">{items.map((i) => <div key={i.id} className={'toast ' + i.kind}>{i.text}</div>)}</div>
    </T.Provider>
  )
}
const HINTS = {
  0: ["API unreachable", "The bot is offline or the API address is wrong. If this site is served over HTTPS, the API must be too."],
  401: ['Session expired', 'Sign in with Discord again to continue.'],
  403: ['Access denied', "You no longer have the required permissions on this server."],
  404: ['Not found', "This page or resource doesn't exist."],
  429: ['Too many requests', 'Wait a few seconds and try again.'],
  500: ['Bot error', 'The bot ran into a problem. Try again in a moment.'],
}
export function ErrorScreen({ code = 500, message, action }) {
  const [t, d] = HINTS[code] || HINTS[500]
  return (
    <div className="errscreen">
      <div className="errcode">{code || '···'}</div>
      <h1>{t}</h1><p>{d}</p>
      {message && <pre className="errmsg">{message}</pre>}
      {action}
    </div>
  )
}
