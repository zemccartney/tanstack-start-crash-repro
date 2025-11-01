import { defineConfig } from 'kysely-ctl'
import 'dotenv/config'
import { Pool } from 'pg'
import { PostgresDialect } from 'kysely'

export default defineConfig({
  dialect: new PostgresDialect({
    pool: new Pool({
      connectionString: process.env.DATABASE_URL,
    }),
  }),
  migrations: {
    migrationFolder: 'migrations',
  },
})
