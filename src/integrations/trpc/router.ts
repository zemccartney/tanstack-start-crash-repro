import { createTRPCRouter } from '@/integrations/trpc/init'

import { todosRouter } from '@/integrations/trpc/todos'

export const trpcRouter = createTRPCRouter({
  todos: todosRouter,
})
export type TRPCRouter = typeof trpcRouter
