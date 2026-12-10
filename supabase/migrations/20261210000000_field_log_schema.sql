-- The Field Log: content schema.
-- Products are only ever reached through a thread, so there is no public
-- product listing page, but the table is readable so stories can annotate it.

create table public.products (
  id          text primary key,
  name        text not null,
  maker       text not null,
  context     text not null,
  behaviour   text not null,
  pairing     text not null,
  specs       jsonb not null default '{}'::jsonb,
  price       numeric(10, 2) not null check (price >= 0),
  created_at  timestamptz not null default now()
);

create table public.threads (
  slug          text primary key check (slug ~ '^[a-z0-9-]+$'),
  title         text not null,
  location      text not null,
  season        text not null,
  movement      text not null check (movement in ('Carrying','Running','Vertical','Submerged','Still')),
  tone          text not null check (tone in ('still','focused','kinetic')),
  format        text not null check (format in ('standard','minimal')),
  temperature   text not null check (temperature in ('Cold','Mild','Warm')),
  terrain       text not null check (terrain in ('Coastal','Mountain','Forest','Water','Lakeside')),
  pace          text not null check (pace in ('Slow','Steady','Fast')),
  person_name   text not null,
  person_note   text not null,
  -- Every thread must carry the shop's voice.
  curator_note  text not null check (length(btrim(curator_note)) > 0),
  sort_order    integer not null default 0,
  published     boolean not null default false,
  created_at    timestamptz not null default now()
);

create table public.frames (
  id               uuid primary key default gen_random_uuid(),
  thread_slug      text not null references public.threads(slug) on delete cascade on update cascade,
  position         integer not null,
  phase            text not null check (phase in ('Before','Approach','During','After')),
  time_label       text not null,
  caption          text not null,
  atmosphere_from  text not null check (atmosphere_from ~ '^#[0-9a-fA-F]{6}$'),
  atmosphere_to    text not null check (atmosphere_to ~ '^#[0-9a-fA-F]{6}$'),
  unique (thread_slug, position)
);

create table public.annotations (
  frame_id    uuid not null references public.frames(id) on delete cascade,
  product_id  text not null references public.products(id) on delete restrict,
  x           numeric(5, 2) not null check (x between 0 and 100),
  y           numeric(5, 2) not null check (y between 0 and 100),
  primary key (frame_id, product_id)
);

create index frames_thread_slug_idx on public.frames (thread_slug);
create index annotations_product_id_idx on public.annotations (product_id);
create index threads_published_sort_idx on public.threads (published, sort_order);

-- Curation cap: a thread can't be published unless it carries 3–7 distinct
-- products (standard) or 1–2 (minimal).
create or replace function public.check_thread_curation(p_slug text)
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_format text;
  v_published boolean;
  v_count integer;
begin
  select format, published into v_format, v_published from public.threads where slug = p_slug;
  if not found or not v_published then
    return;
  end if;
  select count(distinct a.product_id) into v_count
    from public.annotations a join public.frames f on f.id = a.frame_id
   where f.thread_slug = p_slug;
  if v_format = 'standard' and (v_count < 3 or v_count > 7) then
    raise exception 'Thread "%" has % products; standard threads need 3–7.', p_slug, v_count;
  elsif v_format = 'minimal' and (v_count < 1 or v_count > 2) then
    raise exception 'Thread "%" has % products; minimal threads need 1–2.', p_slug, v_count;
  end if;
end;
$$;

create or replace function public.enforce_curation_on_threads()
returns trigger language plpgsql set search_path = '' as $$
begin
  perform public.check_thread_curation(new.slug);
  return null;
end;
$$;

create or replace function public.enforce_curation_on_annotations()
returns trigger language plpgsql set search_path = '' as $$
declare v_slug text;
begin
  select thread_slug into v_slug from public.frames
   where id = coalesce(new.frame_id, old.frame_id);
  if v_slug is not null then
    perform public.check_thread_curation(v_slug);
  end if;
  return null;
end;
$$;

-- Deferred so a thread and its frames/annotations can be written in one transaction.
create constraint trigger threads_curation
  after insert or update on public.threads
  deferrable initially deferred
  for each row execute function public.enforce_curation_on_threads();

create constraint trigger annotations_curation
  after insert or update or delete on public.annotations
  deferrable initially deferred
  for each row execute function public.enforce_curation_on_annotations();

-- Row level security: the public site can read published content only.
-- Editing happens through the dashboard / service role.
alter table public.products    enable row level security;
alter table public.threads     enable row level security;
alter table public.frames      enable row level security;
alter table public.annotations enable row level security;

create policy "Public can read published threads"
  on public.threads for select to anon, authenticated
  using (published);

create policy "Public can read frames of published threads"
  on public.frames for select to anon, authenticated
  using (exists (select 1 from public.threads t where t.slug = thread_slug and t.published));

create policy "Public can read annotations of published threads"
  on public.annotations for select to anon, authenticated
  using (exists (
    select 1 from public.frames f join public.threads t on t.slug = f.thread_slug
     where f.id = frame_id and t.published));

create policy "Public can read products"
  on public.products for select to anon, authenticated
  using (true);
