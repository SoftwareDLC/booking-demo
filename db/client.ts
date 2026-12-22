type Row = Record<string, unknown>;

export type Db = {
  query<T extends Row>(text: string, params?: unknown[]): Promise<T[]>;
  /** Runs a script of several statements as one transaction. */
  script(text: string): Promise<void>;
  close(): Promise<void>;
};

/** Any Postgres at DATABASE_URL (Neon in production); otherwise an embedded one in .data/. */
export async function connect(url = process.env.DATABASE_URL, folder = '.data/pg'): Promise<Db> {
  if (url) {
    const { default: postgres } = await import('postgres');
    // Neon's pooler does not keep prepared statements between queries.
    const sql = postgres(url, { prepare: false, max: 5, onnotice: () => {} });
    return {
      query: async <T extends Row>(text: string, params: unknown[] = []) =>
        [...(await sql.unsafe(text, params as never[]))] as unknown as T[],
      script: async (text) => {
        await sql.begin((tx) => tx.unsafe(text));
      },
      close: () => sql.end(),
    };
  }
  if (process.env.VERCEL) throw new Error('Set DATABASE_URL: Vercel has no disk for the embedded database.');

  const { PGlite } = await import('@electric-sql/pglite');
  if (!folder.startsWith('memory://')) {
    const { mkdirSync } = await import('node:fs');
    mkdirSync(folder, { recursive: true });
  }
  const pg = await PGlite.create(folder);
  return {
    query: async <T extends Row>(text: string, params: unknown[] = []) => (await pg.query<T>(text, params)).rows,
    script: async (text) => {
      await pg.transaction((tx) => tx.exec(text));
    },
    close: () => pg.close(),
  };
}

// One connection per process, kept across hot reloads: the embedded database allows only one.
const shared = globalThis as { bookingDb?: Promise<Db> };
export const db = () => (shared.bookingDb ??= connect());
