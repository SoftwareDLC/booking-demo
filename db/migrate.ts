import { readdirSync, readFileSync } from 'node:fs';
import { connect, type Db } from './client.ts';

const folder = new URL('./migrations/', import.meta.url);

/** Applies each migration that the database has not recorded, in name order. */
export async function migrate(db: Db) {
  await db.script('create table if not exists migrations (name text primary key)');
  const done = new Set((await db.query<{ name: string }>('select name from migrations')).map((row) => row.name));
  const pending = readdirSync(folder).filter((name) => name.endsWith('.sql') && !done.has(name)).sort();
  for (const name of pending) {
    const text = readFileSync(new URL(name, folder), 'utf8');
    await db.script(`${text}\n;insert into migrations (name) values ('${name}');`);
  }
  return pending;
}

if (import.meta.main ?? process.argv[1]?.endsWith('migrate.ts')) {
  const db = await connect();
  const applied = await migrate(db);
  await db.close();
  console.log(applied.length ? `Applied ${applied.join(', ')}` : 'Database is up to date');
}
