import { afterAll, expect, it } from 'vitest';
import { randomUUID } from 'node:crypto';
import postgres from 'postgres';
import { testClient } from '../../test/db-admin-client';
import { logEventAction } from './online-actions';
import { logEventInput } from './online-inputs';
const url = process.env['LUDO_TEST_DATABASE_URL'] ?? '';
if (!/@localhost:\d+\/ludo_test\?host=\/tmp\/ludo-testdb\./.test(url)) throw new Error('Requires isolated test database');
const u = new URL(url);
const sql = postgres({ host: u.searchParams.get('host') ?? '', port: Number(u.port), database: 'ludo_test', username: 'ludo_test' });
afterAll(() => sql.end());

const finish = (id: string, gid: string, level: string) =>
  logEventAction({ context: { userId: id, supabase: testClient({ role: 'authenticated', sub: id }) as never }, data: logEventInput({ kind: 'local_game', platform: 'android', detail: { gid, phase: 'finish', level } }) });

it('the monthly board names the highest level the player has finished, not the last one played', async () => {
  const id = randomUUID();
  await sql`insert into auth.users (id) values (${id})`;
  await finish(id, 'top-easy', 'easy');
  await finish(id, 'top-ultra', 'ultra');
  await finish(id, 'top-medium', 'medium');
  const [row] = await sql`select top_level, games from get_monthly_most_active(50) where user_id = ${id}`;
  expect(row['top_level']).toBe('ultra');
  expect(row['games']).toBe(3);
});

it('a player whose finished games carry no known level gets no level', async () => {
  const id = randomUUID();
  await sql`insert into auth.users (id) values (${id})`;
  await sql`insert into public.app_events (user_id, kind, platform, detail) values (${id}, 'local_game', 'android', ${sql.json({ phase: 'finish', gid: 'no-level', level: 'unknown' })})`;
  const [row] = await sql`select top_level, games from get_monthly_most_active(50) where user_id = ${id}`;
  expect(row['games']).toBe(1);
  expect(row['top_level']).toBeNull();
});
