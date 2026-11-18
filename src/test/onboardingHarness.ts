import { vi } from 'vitest';

/** Tiny owner-scoped Cloud adapter for exercising the real onboarding service. */
export function createOnboardingHarness() {
  const accounts = new Map<string, { step: number; completed: boolean; topics: string[]; aiName: string | null; feedTopics: string[]; phone: string | null; pendingPhone: string | null }>();
  const failures = new Map<string, string>();
  const account = (id: string) => {
    if (!accounts.has(id)) accounts.set(id, { step: 0, completed: false, topics: [], aiName: null, feedTopics: [], phone: null, pendingPhone: null });
    return accounts.get(id)!;
  };
  const rpc = vi.fn(async (name: string, args: Record<string, any>) => {
    const row = account(args._user_id ?? args.p_user_id);
    if (failures.has(name)) return { data: null, error: new Error(failures.get(name)) };
    if (name === 'save_onboarding_preferences') {
      for (const table of ['user_interests', 'user_feed_preferences', 'zeus_user_settings']) {
        if (failures.has(table)) return { data: null, error: new Error(failures.get(table)) };
      }
      writes('onboarding_snapshot', { user_id: args.p_user_id });
      row.topics = [...args.p_interests]; row.feedTopics = [...args.p_interests]; row.aiName = args.p_ai_name;
      return { data: true, error: null };
    }
    if (name === 'finalize_signup_contact') {
      if (args.p_skip) { row.pendingPhone = null; return { data: { status: 'none' }, error: null }; }
      const phone = args.p_phone_number ?? row.pendingPhone;
      if (!phone) return { data: { status: 'none' }, error: null };
      if ([...accounts.values()].some(other => other !== row && other.phone === phone)) return { data: { status: 'conflict' }, error: null };
      row.phone = phone; row.pendingPhone = null;
      return { data: { status: 'saved' }, error: null };
    }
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
