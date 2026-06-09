import { neon } from '@neondatabase/serverless';

export default async function handler(req, res) {
  const sql = neon(process.env.DATABASE_URL);

  await sql`
    CREATE TABLE IF NOT EXISTS players (
      id   SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  if (req.method === 'POST') {
    const { name } = req.body ?? {};
    if (!name?.trim()) {
      return res.status(400).json({ error: 'Name is required' });
    }
    const [player] = await sql`
      INSERT INTO players (name) VALUES (${name.trim()})
      RETURNING id, name, created_at
    `;
    return res.status(201).json(player);
  }

  if (req.method === 'GET') {
    const players = await sql`
      SELECT id, name, created_at FROM players
      ORDER BY created_at DESC LIMIT 50
    `;
    return res.status(200).json(players);
  }

  res.status(405).json({ error: 'Method not allowed' });
}
