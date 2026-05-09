-- Run this entire file in the Supabase SQL Editor
-- Dashboard → SQL Editor → New query → paste → Run

-- ── Jobs ─────────────────────────────────────────────────────────────────────
create table if not exists jobs (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  department   text not null default '',
  location     text not null default '',
  type         text not null default 'Full-time',
  description  text not null default '',
  active       boolean not null default true,
  created_at   timestamptz not null default now()
);

-- ── Applications ──────────────────────────────────────────────────────────────
create table if not exists applications (
  id                  uuid primary key default gen_random_uuid(),
  job_id              text not null,
  job_title           text not null default '',
  name                text not null,
  email               text not null,
  phone               text not null default '',
  address             text not null default '',
  city                text not null default '',
  linkedin            text not null default '',
  cover               text not null default '',
  cv_file             text,
  status              text not null default 'pending'
                        check (status in ('pending','reviewed','interview','approved','rejected')),
  notes               text not null default '',
  interview_date      text not null default '',
  interview_time      text not null default '',
  interview_location  text not null default '',
  submitted_at        timestamptz not null default now()
);

-- ── Storage bucket for CVs ────────────────────────────────────────────────────
-- Creates a PRIVATE bucket (files not publicly accessible)
insert into storage.buckets (id, name, public)
values ('cvs', 'cvs', false)
on conflict (id) do nothing;

-- Allow the service role (used by API routes) full access
create policy "Service role full access - cvs"
  on storage.objects
  for all
  to service_role
  using (bucket_id = 'cvs');

-- ── Disable Row Level Security on both tables (service role bypasses RLS) ─────
-- If you want RLS on, enable it and add policies for the service role.
alter table jobs         disable row level security;
alter table applications disable row level security;
