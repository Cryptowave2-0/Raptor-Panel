// Sidebar entries. `staff` modules are only visible to members who can manage the server.
export const MODULES = [
  { to: '', label: 'Overview', end: true, staff: true, blurb: 'Server summary' },
  { to: 'github', label: 'GitHub', blurb: 'Linked repositories and events' },
  { to: 'messages', label: 'Messages', staff: true, blurb: 'Write and send embeds' },
  { to: 'commands', label: 'Commands', staff: true, blurb: 'Custom text commands' },
  { to: 'moderation', label: 'Moderation', staff: true, blurb: 'Auto-moderation rules' },
  { to: 'reaction-roles', label: 'Reaction roles', staff: true, blurb: 'Roles from reactions' },
  { to: 'welcome', label: 'Welcome', staff: true, blurb: 'Welcome, goodbye and auto-role' },
  { to: 'analytics', label: 'Analytics', staff: true, blurb: 'Members and activity' },
]
