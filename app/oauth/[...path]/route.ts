import { oauth } from '@/server/agent/oauth'

export const runtime = 'nodejs'
const go = async (req: Request, ctx: { params: Promise<{ path: string[] }> }) => oauth(req, (await ctx.params).path.join('/'))
export { go as GET, go as POST, go as OPTIONS }
