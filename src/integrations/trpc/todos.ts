import { TRPCError } from '@trpc/server'
import { z } from 'zod'
import type { TRPCRouterRecord } from '@trpc/server'
import { protectedProcedure } from '@/integrations/trpc/init'

import { db } from '@/server/db'

// Input validation schemas
const createTodoSchema = z.object({
  title: z.string().min(1).max(500),
})

const updateTodoSchema = z.object({
  id: z.number(),
  title: z.string().min(1).max(500).optional(),
  status: z.enum(['todo', 'complete'] as const).optional(),
})

const deleteTodoSchema = z.object({
  id: z.number(),
})

const getTodoSchema = z.object({
  id: z.number(),
})

const listTodosSchema = z.object({
  status: z
    .enum(['todo', 'complete', 'all'] as const)
    .optional()
    .default('all'),
})

export const todosRouter = {
  // List all todos for the authenticated user
  list: protectedProcedure
    .input(listTodosSchema)
    .query(async ({ ctx, input }) => {
      const userId = ctx.authData.user.id

      let query = db
        .selectFrom('todos')
        .where('user_id', '=', userId)
        .orderBy('created_at', 'desc')
        .selectAll()

      // Filter by status if provided
      if (input.status !== 'all') {
        query = query.where('status', '=', input.status)
      }

      return await query.execute()
    }),

  // Get a single todo by ID
  get: protectedProcedure.input(getTodoSchema).query(async ({ ctx, input }) => {
    const userId = ctx.authData.user.id

    const todo = await db
      .selectFrom('todos')
      .where('id', '=', input.id)
      .where('user_id', '=', userId)
      .selectAll()
      .executeTakeFirst()

    if (!todo) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'Todo not found',
      })
    }

    return todo
  }),

  // Create a new todo
  create: protectedProcedure
    .input(createTodoSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.authData.user.id

      const newTodo = await db
        .insertInto('todos')
        .values({
          title: input.title,
          user_id: userId,
          status: 'todo',
        })
        .returningAll()
        .executeTakeFirstOrThrow()

      return newTodo
    }),

  // Update an existing todo
  update: protectedProcedure
    .input(updateTodoSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.authData.user.id

      // First check if the todo exists and belongs to the user
      const existingTodo = await db
        .selectFrom('todos')
        .where('id', '=', input.id)
        .where('user_id', '=', userId)
        .selectAll()
        .executeTakeFirst()

      if (!existingTodo) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Todo not found',
        })
      }

      // Build update object dynamically based on provided fields
      const updateData: Record<string, any> = {}
      if (input.title !== undefined) updateData.title = input.title
      if (input.status !== undefined) updateData.status = input.status

      // Update the todo
      const updatedTodo = await db
        .updateTable('todos')
        .set(updateData)
        .where('id', '=', input.id)
        .where('user_id', '=', userId)
        .returningAll()
        .executeTakeFirstOrThrow()

      return updatedTodo
    }),

  // Toggle todo status between 'todo' and 'complete'
  toggle: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.authData.user.id

      // First get the current todo
      const todo = await db
        .selectFrom('todos')
        .where('id', '=', input.id)
        .where('user_id', '=', userId)
        .selectAll()
        .executeTakeFirst()

      if (!todo) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Todo not found',
        })
      }

      // Toggle the status
      const newStatus = todo.status === 'todo' ? 'complete' : 'todo'

      const updatedTodo = await db
        .updateTable('todos')
        .set({ status: newStatus })
        .where('id', '=', input.id)
        .where('user_id', '=', userId)
        .returningAll()
        .executeTakeFirstOrThrow()

      return updatedTodo
    }),

  // Delete a todo
  delete: protectedProcedure
    .input(deleteTodoSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.authData.user.id

      // Check if todo exists and belongs to user
      const existingTodo = await db
        .selectFrom('todos')
        .where('id', '=', input.id)
        .where('user_id', '=', userId)
        .selectAll()
        .executeTakeFirst()

      if (!existingTodo) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Todo not found',
        })
      }

      // Delete the todo
      await db
        .deleteFrom('todos')
        .where('id', '=', input.id)
        .where('user_id', '=', userId)
        .execute()

      return { success: true, id: input.id }
    }),
} satisfies TRPCRouterRecord
