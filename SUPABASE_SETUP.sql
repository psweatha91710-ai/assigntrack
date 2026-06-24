-- ============================================
-- AssignTrack - Supabase Database Setup
-- Run this in Supabase SQL Editor
-- ============================================

-- 1. STUDENTS TABLE
create table if not exists students (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  roll_number text not null unique,
  email text not null unique,
  department text not null,
  year text not null,
  phone text,
  created_at timestamptz default now()
);

-- 2. ASSIGNMENTS TABLE
create table if not exists assignments (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subject text not null,
  due_date date not null,
  priority text default 'Medium',
  description text,
  created_at timestamptz default now()
);

-- 3. SUBMISSIONS TABLE (links students to assignments)
create table if not exists submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid references assignments(id) on delete cascade,
  student_id uuid references students(id) on delete cascade,
  status text default 'Pending',
  notes text,
  submitted_at timestamptz default now(),
  unique(assignment_id, student_id)
);

-- 4. ENABLE ROW LEVEL SECURITY (for public access)
alter table students    enable row level security;
alter table assignments enable row level security;
alter table submissions enable row level security;

-- 5. POLICIES (allow all for anon - good for demo/learning)
create policy "allow_all_students"    on students    for all using (true) with check (true);
create policy "allow_all_assignments" on assignments for all using (true) with check (true);
create policy "allow_all_submissions" on submissions for all using (true) with check (true);

-- 6. SAMPLE DATA (optional - delete if not needed)
insert into students (name, roll_number, email, department, year, phone) values
  ('Priya Sharma',    'CS2024001', 'priya@college.edu',    'Computer Science', '2nd Year', '9876543210'),
  ('Arjun Kumar',     'CS2024002', 'arjun@college.edu',    'Computer Science', '2nd Year', '9876543211'),
  ('Sneha Patel',     'CS2024003', 'sneha@college.edu',    'Computer Science', '3rd Year', '9876543212'),
  ('Rahul Verma',     'MA2024001', 'rahul@college.edu',    'Mathematics',      '1st Year', '9876543213'),
  ('Divya Nair',      'EC2024001', 'divya@college.edu',    'Electronics',      '2nd Year', '9876543214')
on conflict do nothing;
