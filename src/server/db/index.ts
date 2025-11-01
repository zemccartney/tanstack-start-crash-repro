import { Pool } from 'pg'
import { Kysely, PostgresDialect } from 'kysely'
import type { DB } from '@/server/db/types'

import { env } from '@/env/server'

export const db = new Kysely<DB>({
  dialect: new PostgresDialect({
    pool: new Pool({
      connectionString: env.DATABASE_URL,
    }),
  }),
})
