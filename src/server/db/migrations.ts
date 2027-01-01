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
  {
    // what a museum's whole check said of exactly this content; stories that makers tell by telephone
    name: '003_checks_stories',
    sql: `create table if not exists sd_checks (key text primary key, museum text not null, json jsonb not null, at timestamptz not null default now());
alter table sd_checks enable row level security;
create table if not exists sd_invites (
  id text primary key, museum text not null, hash text not null unique, title text not null, maker text not null, lang text not null, record jsonb,
  by_email text not null, at timestamptz not null default now(), ends timestamptz not null, ended_at timestamptz);
alter table sd_invites enable row level security;
create table if not exists sd_stories (
  id text primary key, museum text not null, invite text not null, key text not null, seconds integer not null, mime text not null, sound bytea not null,
  state text not null default 'sent' check (state in ('sent', 'shown', 'yes', 'no')), text text not null default '', answered_at timestamptz,
  at timestamptz not null default now(), unique (invite, key));
alter table sd_stories enable row level security;
create index if not exists sd_stories_museum on sd_stories(museum, at)`,
  },
  {
    // the museum's own agent, safety copies, what other systems read and hear, e-mails
    name: '004_own_agent_system',
    sql: `alter table sd_jobs add column if not exists own boolean not null default false;
create table if not exists sd_keys (
  museum text primary key, sealed text not null, last4 text not null, model text not null, month_limit numeric not null, by_email text not null, at timestamptz not null default now());
alter table sd_keys enable row level security;
create table if not exists sd_spend (
  id bigint generated always as identity primary key, museum text not null, job text not null, model text not null, tokens_in bigint not null, tokens_again bigint not null, tokens_out bigint not null,
  rupees numeric not null, at timestamptz not null default now());
alter table sd_spend enable row level security;
create index if not exists sd_spend_month on sd_spend(museum, at);
create table if not exists sd_runs (job text primary key, museum text not null, person text not null, messages jsonb not null default '[]', turns integer not null default 0, tries integer not null default 0, lease timestamptz);
alter table sd_runs enable row level security;
create table if not exists sd_copies (
  id text primary key, museum text not null, why text not null check (why in ('hand', 'clock', 'publishing')), by_email text, at timestamptz not null default now(), hash text not null, records integer not null, content bytea not null);
alter table sd_copies enable row level security;
create index if not exists sd_copies_museum on sd_copies(museum, at);
create table if not exists sd_read_keys (
  id text primary key, museum text not null, name text not null, hash text not null unique, last4 text not null, by_email text not null, at timestamptz not null default now(), last_used timestamptz);
alter table sd_read_keys enable row level security;
create table if not exists sd_hooks (
  id text primary key, museum text not null, url text not null, events jsonb not null, sealed text not null, by_email text not null, at timestamptz not null default now(), upto timestamptz not null,
  last_at timestamptz, last_status text, fails integer not null default 0);
alter table sd_hooks enable row level security;
create table if not exists sd_mailed (person text primary key, upto timestamptz not null, tried_at timestamptz);
alter table sd_mailed enable row level security`,
  },
  {
    // the bin; own keys of another company; how fast the rooms are, without who was in them
    name: '005_bin_companies_pace',
    sql: `create table if not exists sd_bin (
  id text primary key, museum text not null, kind text not null, item text not null, title text not null, says text not null default '', by_email text not null, at timestamptz not null default now(),
  going_at timestamptz, holds jsonb not null);
alter table sd_bin enable row level security;
create index if not exists sd_bin_museum on sd_bin(museum, at);
alter table sd_keys add column if not exists company text not null default 'anthropic';
alter table sd_runs add column if not exists company text not null default 'anthropic';
create table if not exists sd_pace (museum text not null, day date not null, room text not null, tier text not null, ms integer not null, n integer not null, primary key (museum, day, room, tier, ms));
alter table sd_pace enable row level security`,
  },
  {
    // keys of several companies, for one museum or for all ('*'); who does what; how much it may cost; what a machine made
    name: '006_services',
    sql: `create table if not exists sd_service_keys (
  museum text not null, service text not null, sealed text not null, last4 text not null, by_email text not null, at timestamptz not null default now(), primary key (museum, service));
alter table sd_service_keys enable row level security;
create table if not exists sd_service_uses (
  museum text not null, what text not null, service text, model text, allowed boolean, voices jsonb not null default '{}', by_email text not null, at timestamptz not null default now(), primary key (museum, what));
alter table sd_service_uses enable row level security;
create table if not exists sd_money (museum text primary key, month_limit numeric not null, by_email text not null, at timestamptz not null default now());
alter table sd_money enable row level security;
alter table sd_spend add column if not exists service text;
alter table sd_spend add column if not exists what text not null default 'agent';
alter table sd_spend add column if not exists shared boolean not null default false;
alter table sd_spend add column if not exists held boolean not null default false;
alter table sd_spend add column if not exists ref text;
create unique index if not exists sd_spend_ref on sd_spend(ref);
create index if not exists sd_spend_shared on sd_spend(at) where shared`,
  },
  {
    // the connector: words that are used once, files a person is asked for, files taken out for a day
    name: '007_connector',
    sql: `create table if not exists sd_once (
  hash text primary key, person text not null, tool text not null, args text not null, holds jsonb not null, at timestamptz not null default now(), ends timestamptz not null, used_at timestamptz);
alter table sd_once enable row level security;
create index if not exists sd_once_ends on sd_once(ends);
create table if not exists sd_drops (
  id text primary key, museum text not null, person text not null, agent text not null default '', what text not null, name text, kind text, file text, at timestamptz not null default now(), ends timestamptz not null);
alter table sd_drops enable row level security;
create index if not exists sd_drops_person on sd_drops(person, at);
create table if not exists sd_exports (
  id text primary key, museum text not null, person text not null, name text not null, mime text not null, size bigint not null, digest text, key text, bytes bytea,
  word text not null unique, word_ends timestamptz not null, at timestamptz not null default now(), ends timestamptz not null);
alter table sd_exports enable row level security;
create index if not exists sd_exports_person on sd_exports(person, at)`,
  },
  {
    // what an agent makes ready and a person presses; it has no effect by itself
    name: '009_prepared',
    sql: `create table if not exists sd_prepared (
  id text primary key, museum text not null, kind text not null, person text not null, email text not null, agent text, why text not null, note text not null default '', wished timestamptz,
  ids jsonb not null default '[]', rules jsonb, seen jsonb not null, state text not null default 'waiting', at timestamptz not null default now(), ended_by text, ended_at timestamptz);
alter table sd_prepared enable row level security;
create index if not exists sd_prepared_museum on sd_prepared(museum, state, at)`,
  },
  {
    // the roster, our own list of sessions, links that are used once, limits against guessing, letters that are tried again
    name: '010_roster',
    sql: `create table if not exists sd_people (
  box text primary key, shown text not null, name text, state text not null check (state in ('active', 'waiting', 'refused', 'suspended')),
  why text not null default '', note text not null default '', ends timestamptz, added_by text, added_at timestamptz not null default now(),
  asked_at timestamptz, asks integer not null default 0, decided_by text, decided_at timestamptz);
alter table sd_people enable row level security;
create index if not exists sd_people_state on sd_people(state, asked_at);
create table if not exists sd_sessions (
  hash text primary key, person text not null, way text not null check (way in ('google', 'password', 'link', 'dev')), browser text not null default '',
  at timestamptz not null default now(), seen_at timestamptz not null default now(), ended_at timestamptz);
alter table sd_sessions enable row level security;
create index if not exists sd_sessions_person on sd_sessions(person, seen_at);
create table if not exists sd_links (
  hash text primary key, kind text not null check (kind in ('ask', 'invite', 'reset')), address text not null, name text, by_email text,
  at timestamptz not null default now(), ends timestamptz not null, used_at timestamptz, ended_at timestamptz);
alter table sd_links enable row level security;
create index if not exists sd_links_address on sd_links(address, kind, at);
create table if not exists sd_tries (kind text not null, key text not null, n integer not null, until timestamptz not null, at timestamptz not null default now(), primary key (kind, key));
alter table sd_tries enable row level security;
create table if not exists sd_outbox (
  id text primary key, address text not null, kind text not null, sealed text, state text not null default 'waiting' check (state in ('waiting', 'sending', 'sent', 'refused', 'failed', 'late')),
  tries integer not null default 0, next_at timestamptz not null default now(), ends timestamptz, error text, at timestamptz not null default now(), sent_at timestamptz);
alter table sd_outbox enable row level security;
create index if not exists sd_outbox_due on sd_outbox(state, next_at);
create index if not exists sd_outbox_address on sd_outbox(address, at)`,
  },
  {
    // the second step: the key of an app on a phone, recovery codes, and who has done the first step and not yet the second
    name: '011_second_step',
    sql: `create table if not exists sd_second (
  person text primary key, sealed text not null, made_at timestamptz not null default now(), on_at timestamptz, last_step integer not null default 0);
alter table sd_second enable row level security;
create table if not exists sd_second_codes (person text not null, hash text not null, used_at timestamptz, primary key (person, hash));
alter table sd_second_codes enable row level security;
create table if not exists sd_second_steps (hash text primary key, person text not null, way text not null, ends timestamptz not null);
alter table sd_second_steps enable row level security;
create index if not exists sd_second_steps_person on sd_second_steps(person)`,
  },
  {
    // what a connection is kept to, and programs that work while nobody is there
    name: '012_helpers',
    sql: `alter table sd_tokens add column if not exists limits jsonb;
alter table sd_asks add column if not exists limits jsonb;
create table if not exists sd_helpers (
  id text primary key, museum text not null, name text not null, person text not null, email text not null, scopes jsonb not null, limits jsonb not null,
  secret text unique, jwk jsonb, at timestamptz not null default now(), last_used timestamptz, ended_at timestamptz, ended_by text);
alter table sd_helpers enable row level security;
create index if not exists sd_helpers_museum on sd_helpers(museum, ended_at);
create index if not exists sd_tokens_app on sd_tokens(app)`,
  },
  {
    // what a service makes for a museum: the work, the pieces that have come, and of each file who or what made it
    name: '013_made',
    sql: `create table if not exists sd_makes (
  job text primary key, museum text not null, person text not null, tasks jsonb not null, tries integer not null default 0, lease timestamptz, at timestamptz not null default now());
alter table sd_makes enable row level security;
create table if not exists sd_make_parts (job text not null, museum text not null, task integer not null, part integer not null, sound bytea not null, at timestamptz not null default now(), primary key (job, task, part));
alter table sd_make_parts enable row level security;
create table if not exists sd_made (
  museum text not null, file text not null, how text not null, service text not null, model text not null, voice text, voice_name text, lang text, type text, item text, exhibition text, path text,
  hash text, seconds numeric, job text not null, at timestamptz not null default now(), primary key (museum, file));
alter table sd_made enable row level security;
create index if not exists sd_made_item on sd_made(museum, type, item)`,
  },
  {
    // of a change that a machine made: how, with which company and model, and who took it
    name: '014_made_words',
    sql: 'alter table sd_changes add column if not exists made jsonb',
  },
  {
    // a job one goes on talking with: what was said, what a person said meanwhile, its plan; jobs that pause, and those that only say what they would do
    name: '015_talk',
    sql: `alter table sd_runs add column if not exists talk jsonb not null default '[]';
alter table sd_runs add column if not exists inbox jsonb not null default '[]';
alter table sd_runs add column if not exists plan jsonb not null default '[]';
alter table sd_runs add column if not exists round integer not null default 0;
alter table sd_runs add column if not exists last_read integer not null default 0;
alter table sd_jobs add column if not exists trial boolean not null default false;
alter table sd_jobs drop constraint if exists sd_jobs_state_check;
alter table sd_jobs add constraint sd_jobs_state_check check (state in ('waiting', 'running', 'paused', 'proposed', 'done', 'failed', 'stopped'))`,
  },
  {
    // jobs that begin by themselves: at a time, or when something has happened
    name: '016_routines',
    sql: `create table if not exists sd_routines (
  id text primary key, museum text not null, name text not null, request text not null, begins jsonb not null, cost_limit numeric not null, is_on boolean not null default true,
  person text not null, by_email text not null, next timestamptz, upto timestamptz not null, tried timestamptz, last_job text, last_at timestamptz, failed text, at timestamptz not null default now());
alter table sd_routines enable row level security;
create index if not exists sd_routines_museum on sd_routines(museum, at)`,
  },
  {
    // what people write to one another on a record, a task or a point, and whom it names
    name: '017_remarks',
    sql: `create table if not exists sd_remarks (
  id text primary key, museum text not null, kind text not null check (kind in ('record', 'task', 'point')), type text not null default '', item text not null, exhibition text, title text not null default '',
  text text not null, by_id text not null, by_email text not null, at timestamptz not null default now());
alter table sd_remarks enable row level security;
create index if not exists sd_remarks_item on sd_remarks(museum, kind, item, at);
create table if not exists sd_named (remark text not null references sd_remarks(id) on delete cascade, museum text not null, box text not null, address text not null, read_at timestamptz, primary key (remark, box));
alter table sd_named enable row level security;
create index if not exists sd_named_box on sd_named(box, museum)`,
  },
  {
    // records a person has taken over from the agents
    name: '018_holds',
    sql: `create table if not exists sd_holds (
  museum text not null, type text not null, item text not null, exhibition text not null default '', title text not null default '', by_id text not null, by_email text not null,
  at timestamptz not null default now(), primary key (museum, type, item, exhibition));
alter table sd_holds enable row level security`,
  },
  {
    // how much the own agent of a museum did on a day
    name: '019_acts',
    sql: `create table if not exists sd_acts (museum text not null, day text not null, n integer not null, primary key (museum, day));
alter table sd_acts enable row level security`,
  },
  {
    // do the links in the texts still lead somewhere
    name: '020_links',
    sql: `create table if not exists sd_link_checks (
  id text primary key, museum text not null, state text not null check (state in ('waiting', 'running', 'done', 'stopped')), by_email text not null, at timestamptz not null default now(), ended_at timestamptz, left_out integer not null default 0);
alter table sd_link_checks enable row level security;
create index if not exists sd_link_checks_museum on sd_link_checks(museum);
create table if not exists sd_links_seen (
  check_id text not null references sd_link_checks(id) on delete cascade, museum text not null, url text not null, places jsonb not null, found text, code integer, said text, leads_to text, at timestamptz, primary key (check_id, url));
alter table sd_links_seen enable row level security`,
  },
  {
    // what the museum's own agent is saying at this moment: only for the eye
    name: '021_says',
    sql: `create table if not exists sd_says (job text primary key, museum text not null, text text not null, at timestamptz not null default now());
alter table sd_says enable row level security`,
  },
  {
    // what makers agreed to, where the words of their stories went, and what was taken back: of that only sums of the words, not the words
    name: '022_consents',
    sql: `create table if not exists sd_consents (
  id text primary key, museum text not null, invite text not null, who text not null, uses jsonb not null, how text not null check (how in ('link', 'told', 'paper')), said text not null, by_email text not null default '',
  at timestamptz not null default now(), ended_at timestamptz);
alter table sd_consents enable row level security;
create unique index if not exists sd_consents_one on sd_consents(invite) where ended_at is null;
create table if not exists sd_story_places (
  id text primary key, museum text not null, story text not null, type text not null, item text not null, exhibition text, path text not null, title text not null default '',
  kind text not null check (kind in ('words', 'translation', 'voice', 'summary', 'picture', 'copy')), answer text not null check (answer in ('yes', 'no')), by_email text not null, at timestamptz not null default now(), cleared_at timestamptz, batch integer);
alter table sd_story_places enable row level security;
create index if not exists sd_story_places_item on sd_story_places(museum, type, item);
create table if not exists sd_story_ends (
  story text primary key, museum text not null, invite text not null, title text not null, by_email text not null default '', at timestamptz not null default now(), prints jsonb not null);
alter table sd_story_ends enable row level security;
create index if not exists sd_story_ends_museum on sd_story_ends(museum);
create table if not exists sd_tell_words (
  museum text not null, lang text not null, sum text not null, by_email text not null, at timestamptz not null default now(), primary key (museum, lang));
alter table sd_tell_words enable row level security;
alter table sd_invites add column if not exists ask text not null default '';
alter table sd_invites add column if not exists link boolean not null default true;
alter table sd_stories add column if not exists answer jsonb`,
  },
  {
    // a story taken back in a museum that can only be looked at: the task stays until a person has looked at the site; and what Sutradhar itself found there
    name: '023_site_checks',
    sql: `create table if not exists sd_site_checks (
  story text primary key, museum text not null, since timestamptz not null default now(), looked jsonb, confirmed_by text, confirmed_at timestamptz);
alter table sd_site_checks enable row level security;
create index if not exists sd_site_checks_open on sd_site_checks(museum) where confirmed_at is null`,
  },
  {
    // whom an owner lets ask the museum's own agent beside those whose role is enough, and for how much; whose money it was; a job over all
    // museums stands under '*' and has its home where it was asked. What earlier conversations have read, perhaps elsewhere, is let go: what was said stays
    name: '024_asking',
    sql: `create table if not exists sd_agent_people (museum text not null, box text not null, shown text not null, rupees numeric not null, by_email text not null, at timestamptz not null default now(), primary key (museum, box));
alter table sd_agent_people enable row level security;
alter table sd_spend add column if not exists person text;
alter table sd_jobs add column if not exists home text;
create index if not exists sd_jobs_home on sd_jobs(home, at) where home is not null;
update sd_runs set messages = '[]', last_read = 0, round = round + 1`,
  },
  {
    // the day a museum opened, and its place in the owners' own order: beside its card, since a row in sd_museums would hold the whole card fast.
    // The index: when something was last changed in a museum
    name: '026_openings',
    sql: `create table if not exists sd_openings (museum text primary key, opened date, place integer, by_email text not null, updated_at timestamptz not null default now());
alter table sd_openings enable row level security;
create index if not exists sd_changes_last on sd_changes(museum, state, at)`,
  },
  {
    // events sent to an address a program names: to whom, until when, how far it has come, and the try that is under way. (There is no 025.)
    name: '027_agent_hooks',
    sql: `create table if not exists sd_agent_hooks (
  id text not null, museum text not null, person text not null, app text not null, client text not null, name text not null, url text not null, sealed text not null, old_sealed text, old_until timestamptz,
  until timestamptz not null, upto bigint not null, msg text, tries integer not null default 0, next_at timestamptz not null, active boolean not null default true, misses integer not null default 0,
  last_at timestamptz, last_error text, failed_since timestamptz, at timestamptz not null default now(), primary key (museum, id));
alter table sd_agent_hooks enable row level security;
create index if not exists sd_agent_hooks_next on sd_agent_hooks(museum, next_at)`,
  },
  {
    // keys of a person's own, their limit, and what was paid with them: in a table by itself, so that no sum of a museum's money, nor of a program from before
    // this, ever has it in. Of a run: whether its person's own key pays (null: the museum's), and in which round it last read what visitors or makers said
    // (-1: never; null: from before this, so perhaps)
    name: '028_own_keys',
    sql: `create table if not exists sd_person_keys (person text not null, service text not null, sealed text not null, last4 text not null, at timestamptz not null default now(), primary key (person, service));
alter table sd_person_keys enable row level security;
create table if not exists sd_person_money (person text primary key, month_limit numeric not null, at timestamptz not null default now());
alter table sd_person_money enable row level security;
create table if not exists sd_person_spend (
  id bigint generated always as identity primary key, person text not null, museum text not null, job text not null, service text not null, model text not null, what text not null,
  tokens_in bigint not null, tokens_again bigint not null, tokens_out bigint not null, rupees numeric not null, held boolean not null default false, ref text unique, at timestamptz not null default now());
alter table sd_person_spend enable row level security;
create index if not exists sd_person_spend_month on sd_person_spend(person, at);
create index if not exists sd_person_spend_museum on sd_person_spend(museum, at);
create index if not exists sd_person_spend_job on sd_person_spend(job);
alter table sd_runs add column if not exists own boolean;
alter table sd_runs add column if not exists others integer`,
  },
]
