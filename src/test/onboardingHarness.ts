import { vi } from 'vitest';

/** Tiny owner-scoped Cloud adapter for exercising the real onboarding service. */
export function createOnboardingHarness() {
  const accounts = new Map<string, { step: number; completed: boolean; topics: string[]; aiName: string | null; feedTopics: string[] }>();
  const failures = new Map<string, string>();
  const account = (id: string) => {
    if (!accounts.has(id)) accounts.set(id, { step: 0, completed: false, topics: [], aiName: null, feedTopics: [] });
    return accounts.get(id)!;
  };
  const rpc = vi.fn(async (name: string, args: Record<string, any>) => {
    const row = account(args._user_id);
    if (failures.has(name)) return { data: null, error: new Error(failures.get(name)) };
    if (name === 'get_onboarding_state') {
      return { data: { onboarding_step: row.step, onboarding_completed: row.completed }, error: null };
    }
    if (name === 'advance_onboarding_step') {
      if (row.step !== args._expected_step) return { data: null, error: new Error('Step mismatch') };
      row.step++;
      return { data: row.step, error: null };
    }
    if (name === 'complete_onboarding') {
      if (row.step < 2 || row.topics.length < 3) return { data: false, error: new Error('Incomplete') };
      row.step = 3;
      row.completed = true;
      return { data: true, error: null };
    }
    throw new Error(`Unexpected RPC ${name}`);
  });
  const writes = vi.fn();
  const from = vi.fn((table: string) => {
    const filters: Record<string, any> = {};
    const builder: any = {
      select: () => builder,
      eq: (key: string, value: unknown) => { filters[key] = value; return builder; },
      maybeSingle: () => builder,
      then: (resolve: (result: unknown) => unknown, reject: (error: unknown) => unknown) => {
        if (!filters.user_id) return Promise.reject(new Error('Owner filter missing')).then(resolve, reject);
        const row = account(filters.user_id);
        const data = table === 'user_interests' ? row.topics.map(interest_value => ({ interest_value }))
          : table === 'zeus_user_settings' ? (row.aiName ? { custom_name: row.aiName } : null) : [];
        return Promise.resolve({ data, error: null }).then(resolve, reject);
      },
      upsert: async (value: any) => {
        writes(table, value);
        if (failures.has(table)) return { error: new Error(failures.get(table)) };
        const row = account(Array.isArray(value) ? value[0].user_id : value.user_id);
        if (table === 'user_interests') row.topics = [...new Set([...row.topics, ...value.map((item: any) => item.interest_value)])] as string[];
        else if (table === 'user_feed_preferences') row.feedTopics = value.priority_topics;
        else if (table === 'zeus_user_settings') row.aiName = value.custom_name;
        return { error: null };
      },
    };
    return builder;
  });
  return { account, rpc, from, writes, failures };
}
