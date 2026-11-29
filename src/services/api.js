import { API_URL, REDIRECT_URI } from '../config'

// ── localStorage: session + data that rarely changes ──
const P = 'raptor:'
export const store = {
  get: (k) => { try { return JSON.parse(localStorage.getItem(P + k)) } catch { return null } },
  set: (k, v) => localStorage.setItem(P + k, JSON.stringify(v)),
  del: (k) => localStorage.removeItem(P + k),
  clear: () => Object.keys(localStorage).filter((k) => k.startsWith(P)).forEach((k) => localStorage.removeItem(k)),
}
const MIN = 60e3
// Reads the cache if it's fresh (TTL), otherwise calls the API. force=true => the Refresh button.
async function cached(key, ttl, fetcher, force) {
  const hit = store.get('c:' + key)
  if (!force && hit && Date.now() - hit.t < ttl) return hit.v
  const v = await fetcher()
  store.set('c:' + key, { t: Date.now(), v })
  return v
}

export class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status }
}
async function req(path, { method = 'GET', body } = {}) {
  const token = store.get('token')
  let res
  try {
    res = await fetch(API_URL + path, {
      method,
      headers: { ...(body && { 'Content-Type': 'application/json' }), ...(token && { Authorization: `Bearer ${token}` }) },
      body: body && JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, "Can't reach the bot's API. It may be offline, or the API isn't served over HTTPS.")
  }
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new ApiError(res.status, data?.error || data?.message || res.statusText)
  return data
}

// All API paths live here: adapt them to APIPanel.py in one place.
const g = (id) => `/api/guilds/${id}`
export const api = {
  health: () => req('/api/health'),
  login: (code) => req('/api/auth/login', { method: 'POST', body: { code, redirect_uri: REDIRECT_URI } }),
  guilds: (force) => cached('guilds', 10 * MIN, () => req('/api/user/guilds'), force),
  // text channels + roles: rarely change => cached for 5 min
  meta: (id, force) => cached('meta:' + id, 5 * MIN, () => req(`${g(id)}/meta`), force),
  github: (id, mine) => req(`${g(id)}/github${mine ? '?scope=mine' : ''}`),
  githubSave: (id, link) => req(`${g(id)}/github`, { method: 'POST', body: link }),
  githubRegister: (id, repo) => req(`${g(id)}/github/register`, { method: 'POST', body: { repo } }),
  githubDetail: (id, token) => req(`${g(id)}/github/${token}`),
  githubSecret: (id, token) => req(`${g(id)}/github/${token}/secret`),
  githubRegenSecret: (id, token) => req(`${g(id)}/github/${token}/secret/regenerate`, { method: 'POST' }),
  githubRename: (id, token, name) => req(`${g(id)}/github/${token}/rename`, { method: 'POST', body: { name } }),
  githubTest: (id, token) => req(`${g(id)}/github/${token}/test`, { method: 'POST' }),
  githubReconnect: (id, token, thread) => req(`${g(id)}/github/${token}/thread/reconnect`, { method: 'POST', body: { thread } }),
  githubRefresh: (id, token) => req(`${g(id)}/github/${token}/refresh`, { method: 'POST' }),
  githubDelete: (id, token) => req(`${g(id)}/github/${token}`, { method: 'DELETE' }),
  sendMessage: (id, payload) => req(`${g(id)}/messages/send`, { method: 'POST', body: payload }),
  editMessage: (id, payload) => req(`${g(id)}/messages/edit`, { method: 'POST', body: payload }),
  loadMessage: (id, channel, message) => req(`${g(id)}/messages/${channel}/${message}`),
  welcome: (id) => req(`${g(id)}/welcome`),
  welcomeSave: (id, b) => req(`${g(id)}/welcome`, { method: 'POST', body: b }),
  moderation: (id) => req(`${g(id)}/moderation`),
  moderationSave: (id, b) => req(`${g(id)}/moderation`, { method: 'POST', body: b }),
  commands: (id) => req(`${g(id)}/commands`),
  commandSave: (id, b) => req(`${g(id)}/commands`, { method: 'POST', body: b }),
  commandPrefix: (id, prefix) => req(`${g(id)}/commands/prefix`, { method: 'POST', body: { prefix } }),
  commandDelete: (id, name) => req(`${g(id)}/commands/${encodeURIComponent(name)}`, { method: 'DELETE' }),
  reactionRoles: (id) => req(`${g(id)}/reaction-roles`),
  reactionRoleAdd: (id, b) => req(`${g(id)}/reaction-roles`, { method: 'POST', body: b }),
  reactionRoleDelete: (id, rid) => req(`${g(id)}/reaction-roles/${rid}`, { method: 'DELETE' }),
  analytics: (id, days) => req(`${g(id)}/analytics?days=${days}`),
}
