-- Server-owned Google OAuth credentials for Zeux. The browser roles receive
-- no table privileges; Edge Functions use the service role after validating
-- the caller's JWT. Token payloads are AES-GCM encrypted before insertion.
create table if not exists public.zeux_google_connections (
  user_id uuid primary key references public.profiles(user_id) on delete cascade,
  google_subject text,
  google_email text,
  access_token_ciphertext text not null,
  refresh_token_ciphertext text,
  token_expires_at timestamptz not null,
  scopes text[] not null default '{}',
  connected_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.zeux_google_oauth_states (
  state_hash text primary key,
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  redirect_path text not null default '/settings?tab=organizer',
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists zeux_google_states_expiry_idx
  on public.zeux_google_oauth_states (expires_at);

alter table public.zeux_google_connections enable row level security;
alter table public.zeux_google_oauth_states enable row level security;

revoke all on table public.zeux_google_connections from anon, authenticated;
revoke all on table public.zeux_google_oauth_states from anon, authenticated;
grant all on table public.zeux_google_connections to service_role;
grant all on table public.zeux_google_oauth_states to service_role;

comment on table public.zeux_google_connections is
  'Encrypted Google OAuth tokens. Access only through authenticated Zeux Edge Functions.';
