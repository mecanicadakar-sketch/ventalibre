import { neon } from '@neondatabase/serverless';

let client;

// Uso: await sql`select * from users where id = ${id}`
export function sql(strings, ...values) {
  if (!client) {
    if (!process.env.DATABASE_URL) throw new Error('Falta la variable DATABASE_URL');
    client = neon(process.env.DATABASE_URL);
  }
  return client(strings, ...values);
}
