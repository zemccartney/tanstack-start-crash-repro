import { TRPCError, initTRPC } from '@trpc/server'
import superjson from 'superjson'
import type { FetchCreateContextFnOptions } from '@trpc/server/adapters/fetch'

import { auth } from '@/lib/auth'

export const createContext = async (options: FetchCreateContextFnOptions) => {
  const authData = await auth.api.getSession({ headers: options.req.headers })

  return {
    authData,
  }
}

export type Context = Awaited<ReturnType<typeof createContext>>
const t = initTRPC.context<Context>().create({
  transformer: superjson,
})

export const createTRPCRouter = t.router
export const publicProcedure = t.procedure

export const protectedProcedure = t.procedure.use(
  async function isAuthed(opts) {
    const { ctx } = opts
    if (!ctx.authData) {
      throw new TRPCError({ code: 'UNAUTHORIZED' })
    }
    return opts.next({
      ctx: {
        authData: ctx.authData,
      },
    })
  },
)
