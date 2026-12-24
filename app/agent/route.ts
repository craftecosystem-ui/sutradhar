import { agent } from '@/server/agent/mcp'

export const runtime = 'nodejs'
export const maxDuration = 300
export { agent as GET, agent as POST, agent as DELETE }
