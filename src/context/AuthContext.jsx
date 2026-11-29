import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react'
import { api, store } from '../services/api'

const Ctx = createContext(null)
export const useAuth = () => useContext(Ctx)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => store.get('user'))
  const [authed, setAuthed] = useState(() => !!store.get('token'))
  const [busy, setBusy] = useState(() => new URLSearchParams(location.search).has('code'))
  const [error, setError] = useState(null)
  const done = useRef(false)

  // OAuth2 return: Discord sends ?code=... (before the #) -> exchanged exactly once.
  useEffect(() => {
    const code = new URLSearchParams(location.search).get('code')
    if (!code || done.current) return
    done.current = true
    api.login(code)
      .then((r) => {
        store.set('token', r.token); store.set('user', r.user || null)
        if (r.guilds) store.set('c:guilds', { t: Date.now(), v: r.guilds })
        setUser(r.user || null); setAuthed(true)
        location.hash = '#/servers'
      })
      .catch((e) => setError(e))
      .finally(() => { history.replaceState(null, '', location.pathname + location.hash); setBusy(false) })
  }, [])

  const logout = useCallback(() => { store.clear(); setUser(null); setAuthed(false); location.hash = '#/' }, [])
  return <Ctx.Provider value={{ user, authed, busy, error, logout, setError }}>{children}</Ctx.Provider>
}
