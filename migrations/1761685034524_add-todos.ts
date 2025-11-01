import { sql } from 'kysely'
import type { Kysely } from 'kysely'

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable('todos')
    .addColumn('id', 'serial', (col) => col.primaryKey())
    .addColumn('title', 'varchar', (col) => col.notNull())
    .addColumn('status', 'text', (col) =>
      col
        .notNull()
        .check(sql`status IN ('todo', 'complete')`)
        .defaultTo('todo'),
    )
    .addColumn('user_id', 'text', (col) =>
      col.notNull().references('user.id').onDelete('cascade'),
    )
    .addColumn('created_at', 'timestamp', (col) =>
      col.notNull().defaultTo(sql`CURRENT_TIMESTAMP`),
    )
    .addColumn('updated_at', 'timestamp', (col) =>
      col.notNull().defaultTo(sql`CURRENT_TIMESTAMP`),
    )
    .execute()

  // Create an index on user_id for faster queries
  await db.schema
    .createIndex('todos_user_id_idx')
    .on('todos')
    .column('user_id')
    .execute()

  // Create an index on status for filtering
  await db.schema
    .createIndex('todos_status_idx')
    .on('todos')
    .column('status')
    .execute()

  // Add a trigger to update the updated_at timestamp
  await sql`
	CREATE OR REPLACE FUNCTION update_updated_at_column()
	RETURNS TRIGGER AS $$
	BEGIN
	  NEW.updated_at = CURRENT_TIMESTAMP;
	  RETURN NEW;
	END;
	$$ language 'plpgsql';
  `.execute(db)

  await sql`
	CREATE TRIGGER update_todos_updated_at
	BEFORE UPDATE ON todos
	FOR EACH ROW
	EXECUTE FUNCTION update_updated_at_column();
  `.execute(db)
}

export async function down(db: Kysely<any>): Promise<void> {
  // Drop the trigger first
  await sql`DROP TRIGGER IF EXISTS update_todos_updated_at ON todos`.execute(db)

  // Drop the function
  await sql`DROP FUNCTION IF EXISTS update_updated_at_column`.execute(db)

  // Drop the indexes
  await db.schema.dropIndex('todos_status_idx').execute()
  await db.schema.dropIndex('todos_user_id_idx').execute()

  // Drop the table
  await db.schema.dropTable('todos').execute()
}
