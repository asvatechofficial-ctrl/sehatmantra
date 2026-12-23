-- SEHAT MANTRA – PostgreSQL / Supabase schema
create extension if not exists pgcrypto;

create type user_role as enum ('free','paid','trainer','admin');
create type user_status as enum ('pending','approved','blocked');
create type lead_status as enum ('new','contacted','interested','demo_booked','joined','not_interested');

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '', mobile text unique, email text,
  role user_role not null default 'free', status user_status not null default 'pending',
  age int, gender text, height_cm numeric, weight_kg numeric, goal text,
  medical_conditions text, allergies text,
  trainer_id uuid references profiles(id), next_checkin date,
  created_at timestamptz not null default now()
);

-- Website content
create table site_content (key text primary key, value jsonb not null, updated_at timestamptz default now());
create table programs (id uuid primary key default gen_random_uuid(), name text not null, description text, icon text, image_url text, duration_days int, price_inr int, active boolean default true, sort int default 0);
create table trainers (id uuid primary key default gen_random_uuid(), profile_id uuid references profiles(id), name text not null, title text, phone text, photo_url text);
create table testimonials (id uuid primary key default gen_random_uuid(), name text, body text, photo_url text, consent boolean not null default false, published boolean default false);
create table blog_posts (id uuid primary key default gen_random_uuid(), title text not null, slug text unique, body text, published_at timestamptz);
create table faqs (id uuid primary key default gen_random_uuid(), question text, answer text, sort int default 0);
create table health_tools (key text primary key, enabled boolean not null default true);

-- Plans and payments
create table plans (id uuid primary key default gen_random_uuid(), name text not null, price_inr int not null, duration text check (duration in ('monthly','quarterly','yearly')), features text[] default '{}', active boolean default true);
create table coupons (code text primary key, percent int check (percent between 1 and 100), valid_till date, active boolean default true);
create table subscriptions (id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles(id) on delete cascade, plan_id uuid references plans(id), starts_on date not null, ends_on date not null, status text default 'active');
create table payments (id uuid primary key default gen_random_uuid(), user_id uuid references profiles(id), plan_id uuid references plans(id), amount_inr int not null, coupon_code text references coupons(code), method text, razorpay_order_id text unique, razorpay_payment_id text unique, status text not null default 'created', invoice_no text unique, created_at timestamptz default now());

-- Coaching
create table measurements (id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles(id) on delete cascade, taken_on date not null default current_date, weight numeric, waist numeric, hip numeric, chest numeric, arms numeric, unique (user_id, taken_on));
create table progress_photos (id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles(id) on delete cascade, kind text check (kind in ('before','after')), storage_path text not null, created_at timestamptz default now());
create table tool_results (id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles(id) on delete cascade, tool text, result jsonb, created_at timestamptz default now());
create table body_reports (id uuid primary key default gen_random_uuid(), user_id uuid references profiles(id), name text, mobile text, intake jsonb, readings jsonb, created_by uuid references profiles(id), created_at timestamptz default now());
create table reference_ranges (key text primary key, label text, label_local text, normal_m text, normal_f text, high_m text, high_f text, risk_m text, risk_f text);
create table diet_plans (id uuid primary key default gen_random_uuid(), name text, diet_type text check (diet_type in ('veg','non_veg')), meals jsonb);
create table workout_plans (id uuid primary key default gen_random_uuid(), name text, video_url text, steps jsonb);
create table plan_assignments (user_id uuid primary key references profiles(id) on delete cascade, diet_plan_id uuid references diet_plans(id), workout_plan_id uuid references workout_plans(id), assigned_by uuid references profiles(id));
create table daily_checks (user_id uuid references profiles(id) on delete cascade, on_date date, workout_done jsonb default '[]', water_glasses int default 0, primary key (user_id, on_date));
create table live_classes (id uuid primary key default gen_random_uuid(), title text, starts_at timestamptz not null, join_url text, trainer_id uuid references trainers(id), batch text, recording_url text);
create table attendance (class_id uuid references live_classes(id) on delete cascade, user_id uuid references profiles(id) on delete cascade, present boolean default false, primary key (class_id, user_id));

-- CRM and messaging
create table leads (id uuid primary key default gen_random_uuid(), name text not null, mobile text, whatsapp text, goal text, source text, status lead_status default 'new', follow_up_on date, note text, assigned_to uuid references profiles(id), contacted_at timestamptz, created_at timestamptz default now());
create table lead_activities (id uuid primary key default gen_random_uuid(), lead_id uuid references leads(id) on delete cascade, note text, by_user uuid references profiles(id), created_at timestamptz default now());
create table message_templates (key text primary key, name text, body text, wa_template_name text, enabled boolean default true);
create table notifications (id uuid primary key default gen_random_uuid(), user_id uuid references profiles(id) on delete cascade, channel text check (channel in ('in_app','whatsapp','sms','email')), body text, send_at timestamptz default now(), sent_at timestamptz, read_at timestamptz, dedupe_key text unique);
-- Secrets: service role only. Prefer env vars / Supabase Vault for keys.
create table integration_settings (key text primary key, value_encrypted text, updated_at timestamptz default now());

-- Future AI agent
create table ai_chat_logs (id uuid primary key default gen_random_uuid(), user_id uuid references profiles(id) on delete cascade, direction text check (direction in ('in','out')), message text, created_at timestamptz default now());
create table ai_daily_updates (id uuid primary key default gen_random_uuid(), user_id uuid references profiles(id) on delete cascade, on_date date, diet text, workout boolean, water_litres numeric, sleep_hours numeric, mood text, unique (user_id, on_date));
create table ai_reports (id uuid primary key default gen_random_uuid(), user_id uuid references profiles(id) on delete cascade, period_start date, period_end date, summary text, data jsonb, created_at timestamptz default now());

-- ---------- Row Level Security ----------
create function is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from profiles where id = auth.uid() and role = 'admin' and status <> 'blocked') $$;
create function is_my_client(u uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from profiles c join profiles t on t.id = c.trainer_id where c.id = u and t.id = auth.uid() and t.role = 'trainer' and t.status = 'approved') $$;

-- RLS on EVERY table, admin can do everything
do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy admin_all on %I for all using (is_admin()) with check (is_admin())', t);
  end loop;
  -- public website content is readable by anyone
  foreach t in array array['site_content','programs','trainers','blog_posts','faqs','health_tools','plans'] loop
    execute format('create policy public_read on %I for select using (true)', t);
  end loop;
  -- members manage their own records; their trainer can read them
  foreach t in array array['measurements','progress_photos','tool_results','daily_checks'] loop
    execute format('create policy own_rows on %I for all using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
    execute format('create policy trainer_read on %I for select using (is_my_client(user_id))', t);
  end loop;
  foreach t in array array['subscriptions','payments','notifications','plan_assignments','attendance'] loop
    execute format('create policy own_read on %I for select using (user_id = auth.uid())', t);
  end loop;
end $$;

create policy published_testimonials on testimonials for select using (published and consent);
create policy own_profile_read on profiles for select using (id = auth.uid() or is_my_client(id));
create policy own_profile_update on profiles for update using (id = auth.uid()) with check (id = auth.uid());
-- Members must not be able to promote or unblock themselves
revoke update on profiles from authenticated;
grant update (name, email, age, gender, height_cm, weight_kg, goal, medical_conditions, allergies) on profiles to authenticated;
-- Admin changes to role/status/trainer go through server routes using the service role.
create policy assigned_diet on diet_plans for select using (exists (select 1 from plan_assignments a where a.diet_plan_id = diet_plans.id and a.user_id = auth.uid()));
create policy assigned_workout on workout_plans for select using (exists (select 1 from plan_assignments a where a.workout_plan_id = workout_plans.id and a.user_id = auth.uid()));
create policy subscriber_classes on live_classes for select using (exists (select 1 from subscriptions s where s.user_id = auth.uid() and s.ends_on >= current_date));
-- Leads: no public insert. The website posts to a server route (rate limit + captcha).

create function handle_new_user() returns trigger language plpgsql security definer set search_path = public as
$$ begin insert into profiles (id, mobile, email) values (new.id, new.phone, new.email); return new; end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();
