// @vitest-environment node
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { expect, it, vi } from 'vitest';

async function scoreResponse(trust: number) {
  let handler: (req: Request) => Promise<Response>;
  const posts = [{ id: 'p1', user_id: 'author', body: 'Une belle journée', created_at: new Date().toISOString(), likes_count: 0, comments_count: 0 }];
  const query = (data: unknown) => {
    const chain: any = { then: (resolve: any) => Promise.resolve({ data }).then(resolve) };
    for (const key of ['select', 'gte', 'order', 'limit', 'or', 'eq']) chain[key] = () => chain;
    return chain;
  };
  const client = { auth: { getUser: async () => ({ data: { user: { id: 'viewer' } } }) }, from: (table: string) => query(table === 'posts' ? posts : table === 'trust_scores' ? [{ user_id: 'author', trust_score: trust }] : []) };
  const source = ts.transpileModule(readFileSync('supabase/functions/feed-scoring/index.ts', 'utf8').replace(/^import[^;]+;\r?\n/gm, ''), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  new Function('Deno', 'createClient', 'getCorsHeaders', 'getClientIP', 'checkRateLimit', 'cached', source)(
    { serve: (fn: typeof handler) => { handler = fn; }, env: { get: () => 'test' } },
    () => client, () => ({}), () => 'ip', async () => null, async (_key: string, _ttl: number, fn: () => unknown) => fn(),
  );
  return handler!(new Request('https://local.invalid', { method: 'POST', headers: { Authorization: 'Bearer test', 'Content-Type': 'application/json' }, body: '{}' }));
}
it('keeps private trust and additive score details out of the browser response', async () => {
  vi.spyOn(Math, 'random').mockReturnValue(0.5);
  try {
    const high = await scoreResponse(95);
    const low = await scoreResponse(5);
    expect(high.status).toBe(200);
    expect(high.headers.get('Cache-Control')).toBe('no-store');
    expect(await high.json()).toEqual(await low.json());
  } finally { vi.restoreAllMocks(); }
});
it('preserves the existing score response shape using rank only', async () => {
  expect(await (await scoreResponse(50)).json()).toEqual({ postIds: ['p1'], scores: { p1: { score: 1, factors: {} } } });
});
