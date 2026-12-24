import { handle } from '@/server/api/handle'

export const runtime = 'nodejs'
// a publication may go on after its answer, while the museum's whole check is made
export const maxDuration = 300

const go = async (req: Request, ctx: { params: Promise<{ path: string[] }> }) => handle(req, (await ctx.params).path)

export { go as GET, go as POST, go as PUT, go as PATCH, go as DELETE }
