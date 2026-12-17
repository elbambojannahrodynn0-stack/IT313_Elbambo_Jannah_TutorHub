
-- ==========================================
-- TUTORHUB DATABASE
-- IT313 PERFORMANCE INNOVATIVE TASK
-- ==========================================

-- ==========================================
-- 1. SESSIONS TABLE
-- ==========================================

create table public.sessions (
    id bigint generated always as identity primary key,
    subject text not null,
    tutor text not null,
    category text not null,
    description text not null,
    day text not null,
    start_time text not null,
    end_time text not null,
    room text not null,
    lat double precision not null,
    lng double precision not null,
    seats int not null,
    color text not null
);

-- Enable Row Level Security
alter table public.sessions enable row level security;

-- Everyone can read tutoring sessions
create policy "Anyone can read sessions"
on public.sessions
for select
to anon, authenticated
using (true);


-- ==========================================
-- 2. BOOKINGS TABLE
-- ==========================================

create table public.bookings (
    id bigint generated always as identity primary key,
    user_id uuid not null default auth.uid()
        references auth.users(id),
    session_id bigint not null
        references public.sessions(id),
    student_id text not null,
    topic text not null,
    checked_in boolean not null default false,
    created_at timestamptz not null default now(),

    unique (user_id, session_id)
);

-- Enable Row Level Security
alter table public.bookings enable row level security;


-- ==========================================
-- 3. BOOKINGS ROW LEVEL SECURITY POLICIES
-- ==========================================

-- SELECT: Users can view only their own bookings.
create policy "Users can view their own bookings"
on public.bookings
for select
to authenticated
using (auth.uid() = user_id);


-- INSERT: Users can create bookings for themselves.
create policy "Users can create their own bookings"
on public.bookings
for insert
to authenticated
with check (auth.uid() = user_id);


-- UPDATE: Users can update only their own bookings.
create policy "Users can update their own bookings"
on public.bookings
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);


-- DELETE: Users can delete only their own bookings.
create policy "Users can delete their own bookings"
on public.bookings
for delete
to authenticated
using (auth.uid() = user_id);


-- ==========================================
-- 4. STARTER TUTORING SESSIONS
-- ==========================================

insert into public.sessions
(
    subject,
    tutor,
    category,
    description,
    day,
    start_time,
    end_time,
    room,
    lat,
    lng,
    seats,
    color
)
values

(
    'Data Structures',
    'Ana Cruz, BSIT 4',
    'Programming',
    'Linked lists, stacks, queues, and trees, with worked exercises.',
    'Mon',
    '15:00',
    '16:30',
    'ICT Building, Lab 2',
    8.4542,
    124.6319,
    5,
    '#2563EB'
),

(
    'Calculus 1',
    'Miguel Santos, BSCE 3',
    'Math',
    'Limits, derivatives, and practice for the long exam.',
    'Mon',
    '15:30',
    '17:00',
    'Science Hall, Room 201',
    8.4549,
    124.6325,
    8,
    '#7C3AED'
),

(
    'Web Development',
    'Lea Ramos, BSIT 3',
    'Programming',
    'HTML, CSS, and JavaScript basics for your first website.',
    'Tue',
    '13:00',
    '14:30',
    'ICT Building, Lab 1',
    8.4542,
    124.6319,
    6,
    '#0891B2'
),

(
    'General Physics',
    'Carlo Reyes, BSEE 4',
    'Science',
    'Kinematics and forces, one problem set at a time.',
    'Wed',
    '10:00',
    '11:30',
    'Science Hall, Room 105',
    8.4549,
    124.6325,
    4,
    '#16A34A'
),

(
    'Technical Writing',
    'Bea Lim, BSEd 4',
    'Languages',
    'Reports, citations, and clear sentences for capstone papers.',
    'Thu',
    '16:00',
    '17:00',
    'Library, Study Hall B',
    8.4536,
    124.6312,
    10,
    '#EA580C'
),

(
    'Accounting Basics',
    'Paolo Tan, BSBA 3',
    'Business',
    'Debits, credits, and the accounting cycle with sample entries.',
    'Fri',
    '09:00',
    '10:30',
    'Business Hall, Room 3',
    8.4531,
    124.6330,
    6,
    '#CA8A04'
),

(
    'Discrete Math',
    'Nina Flores, BSCS 4',
    'Math',
    'Logic, sets, and proofs with step-by-step solutions.',
    'Fri',
    '14:00',
    '15:30',
    'Science Hall, Room 201',
    8.4549,
    124.6325,
    5,
    '#DB2777'
),

(
    'Database Systems',
    'Ivan Garcia, BSIT 4',
    'Programming',
    'ER diagrams, normalization, and SQL queries for your project.',
    'Sat',
    '08:00',
    '10:00',
    'ICT Building, Lab 3',
    8.4542,
    124.6319,
    7,
    '#DC2626'
);

-- ==========================================
-- END OF TUTORHUB DATABASE
-- ==========================================
