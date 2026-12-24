/** The steps, in order. In code and not in files, so that a deployment always carries them. */
import 'server-only'

const TABLES: Record<string, string> = {
  sd_museums: `
    id text primary key, name text not null, craft text not null default '',
    state text not null default 'draft' check (state in ('draft', 'building', 'live', 'closed')),
    address text, picture text, manifest jsonb, sort integer not null default 0,
    created_by text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()`,
  sd_roles: `
    role text primary key, name text not null, rights jsonb not null, sort integer not null default 0, updated_at timestamptz not null default now()`,
  sd_grants: `
    pattern text not null, museum text not null, role text not null references sd_roles(role),
    added_by text, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
    primary key (pattern, museum)`,
  sd_batches: `
    museum text not null, number integer not null, exhibition text,
    state text not null check (state in ('planned', 'published', 'failed', 'cancelled')),
    note text not null default '', by_email text not null, by_id text, planned_for timestamptz, at timestamptz,
    release integer, restored integer, failure text, digest text, change_ids jsonb not null default '[]', held jsonb not null default '[]',
    created_at timestamptz not null default now(), primary key (museum, number)`,
  sd_changes: `
    id bigint generated always as identity primary key, museum text not null, exhibition text, type text not null, item text not null,
    title text not null default '', path text not null default '', before jsonb, after jsonb,
    op text not null check (op in ('set', 'unset', 'create', 'delete', 'restore')),
    state text not null check (state in ('proposed', 'draft', 'published', 'refused', 'undone')),
    base text not null, why text, batch integer, by_id text, by_email text not null, agent text, job text,
    at timestamptz not null default now(), decided_by text, decided_at timestamptz`,
  sd_values: `
    museum text not null, scope text not null, key text not null, json jsonb not null,
    updated_by text, updated_at timestamptz not null default now(), primary key (museum, scope, key)`,
  sd_points: `
    id text primary key, museum text not null, room text not null default '', verdict text not null default '', kind text not null default '',
    words text not null default '', mends text not null default '', place jsonb, look jsonb, hour text, quality text, picture text, record jsonb,
    state text not null default 'open' check (state in ('open', 'working', 'proposed', 'done', 'left')), job text,
    by_email text not null, agent text, at timestamptz not null default now(), updated_at timestamptz not null default now()`,
  sd_walks: `
    id bigint generated always as identity primary key, museum text not null, room text not null, verdict text not null check (verdict in ('right', 'points')),
    by_email text not null, at timestamptz not null default now()`,
  sd_jobs: `
    id text primary key, museum text not null, request text not null, place jsonb, agent text,
    state text not null default 'waiting' check (state in ('waiting', 'running', 'proposed', 'done', 'failed', 'stopped')),
    steps jsonb not null default '[]', cost_limit numeric, cost numeric, by_email text not null,
    at timestamptz not null default now(), updated_at timestamptz not null default now()`,
  sd_tasks: `
    id text primary key, museum text not null, title text not null, who text, due date, col text not null default 'todo', sort double precision not null default 0,
    link jsonb, by_email text not null, agent text, at timestamptz not null default now(), updated_at timestamptz not null default now()`,
  sd_tokens: `
    id text primary key, person text not null, email text not null, client text not null, hash text not null unique, scopes jsonb not null,
    expires_at timestamptz, last_used timestamptz, revoked_at timestamptz, created_at timestamptz not null default now()`,
  sd_prefs: `
    person text primary key, json jsonb not null default '{}', updated_at timestamptz not null default now()`,
  sd_log: `
    id bigint generated always as identity primary key, at timestamptz not null default now(), museum text, by_id text, by_email text, agent text,
    action text not null, kind text not null default '', item text not null default '', line text not null`,
}
const INDEXES = [
  'sd_changes_open on sd_changes(museum, state, id)',
  'sd_changes_item on sd_changes(museum, type, item, id)',
  'sd_points_room on sd_points(museum, state, at)',
  'sd_walks_room on sd_walks(museum, room, at)',
  'sd_jobs_state on sd_jobs(museum, state, at)',
  'sd_tasks_col on sd_tasks(museum, col, sort)',
  'sd_log_museum on sd_log(museum, id)',
  'sd_tokens_person on sd_tokens(person)',
  'sd_batches_planned on sd_batches(state, planned_for)',
]
/** Name, name on the screen, rights (design/gen5.cjs, "What each role may do"). */
const ROLES: [string, string, string[]][] = [
  ['owner', 'Owner', ['read', 'works', 'words', 'settings', 'types', 'figures', 'shop', 'publish', 'people']],
  ['editor', 'Editor', ['read', 'works', 'words', 'settings', 'figures', 'shop', 'publish']],
  ['curator', 'Curator', ['read', 'works', 'words', 'figures']],
  ['translator', 'Translator', ['read', 'words']],
  ['viewer', 'Viewer', ['read']],
]

export const MIGRATIONS: readonly { name: string; sql: string }[] = [
  {
    name: '001_ground',
    sql: [
      ...Object.entries(TABLES).flatMap(([t, cols]) => [`create table if not exists ${t} (${cols})`, `alter table ${t} enable row level security`]),
      ...INDEXES.map((i) => `create index if not exists ${i}`),
      ...ROLES.map(([r, n, rights], i) => `insert into sd_roles (role, name, rights, sort) values ('${r}', '${n}', '${JSON.stringify(rights)}', ${i}) on conflict (role) do nothing`),
    ].join(';\n'),
  },
  {
    // agents that may ask to be connected, what they asked, and tokens that are renewed
    name: '002_agents',
    sql: `create table if not exists sd_clients (id text primary key, name text not null, redirects jsonb not null, created_at timestamptz not null default now());
alter table sd_clients enable row level security;
create table if not exists sd_asks (
  id text primary key, client text not null, name text not null, redirect text not null, state text, challenge text not null, scopes jsonb not null,
  person text, granted jsonb, code text unique, expires_at timestamptz not null, used_at timestamptz, token text, created_at timestamptz not null default now());
alter table sd_asks enable row level security;
alter table sd_tokens add column if not exists app text;
alter table sd_tokens add column if not exists renew text;
alter table sd_tokens add column if not exists spent text;
alter table sd_tokens add column if not exists renew_until timestamptz;
create unique index if not exists sd_tokens_renew on sd_tokens(renew);
create index if not exists sd_tokens_spent on sd_tokens(spent)`,
  },
]
