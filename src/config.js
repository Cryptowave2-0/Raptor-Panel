// Everything comes from .env: change VITE_API_URL and rebuild, nothing else to touch.
export const API_URL = (import.meta.env.VITE_API_URL || 'https://raptor-panel.planet-edit.workers.dev/').replace(/\/$/, '')
export const CLIENT_ID = import.meta.env.VITE_DISCORD_CLIENT_ID || '1048349506699272192'
export const REDIRECT_URI = import.meta.env.VITE_REDIRECT_URI ||
  (import.meta.env.PROD ? 'https://cryptowave2-0.github.io/Raptor-Panel/' : location.origin + location.pathname)
export const loginUrl = () =>
  `https://discord.com/oauth2/authorize?client_id=${CLIENT_ID}&response_type=code&scope=identify%20guilds&redirect_uri=${encodeURIComponent(REDIRECT_URI)}`
export const inviteUrl = (gid) =>
  `https://discord.com/oauth2/authorize?client_id=${CLIENT_ID}&scope=bot%20applications.commands&permissions=8${gid ? `&guild_id=${gid}&disable_guild_select=true` : ''}`
