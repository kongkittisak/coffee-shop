-- Run this SQL script in Supabase Dashboard -> SQL Editor
-- Project: https://bvfegjkcfljtiwapehzl.supabase.co

create table if not exists public.orders (
  id text primary key,
  order_number text not null unique,
  customer_email text not null,
  customer_name text not null,
  fulfillment_type text not null check (fulfillment_type in ('pickup', 'delivery')),
  delivery_address text,
  delivery_phone text,
  items jsonb not null default '[]'::jsonb,
  subtotal numeric not null default 0,
  delivery_fee numeric not null default 0,
  total_amount numeric not null default 0,
  status text not null check (
    status in (
      'awaiting_payment',
      'awaiting_confirmation',
      'pending_staff',
      'preparing',
      'ready',
      'shipping',
      'completed'
    )
  ),
  payment_confirmed_at timestamptz,
  order_confirmed_at timestamptz,
  accepted_at timestamptz,
  ready_at timestamptz,
  received_at timestamptz,
  survey_score integer check (survey_score between 0 and 10),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.satisfaction_surveys (
  id text primary key,
  order_id text not null references public.orders(id) on delete cascade,
  order_number text not null,
  customer_email text not null,
  customer_name text not null,
  score integer not null check (score between 0 and 10),
  comment text not null default '',
  fulfillment_type text not null check (fulfillment_type in ('pickup', 'delivery')),
  created_at timestamptz not null default now()
);

create table if not exists public.shop_reviews (
  id text primary key,
  author_name text not null,
  author_role text not null default 'ลูกค้าประจำ',
  visit_context text not null default 'รับที่ร้าน',
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  created_at timestamptz not null default now()
);

alter table public.orders enable row level security;
alter table public.satisfaction_surveys enable row level security;
alter table public.shop_reviews enable row level security;

-- Public read access for reviews
create policy "Public can read shop reviews"
  on public.shop_reviews for select using (true);

create policy "Authenticated can insert shop reviews"
  on public.shop_reviews for insert with check (true);

-- Orders policies (adjust for stricter staff roles in production)
create policy "Users can read orders"
  on public.orders for select using (true);

create policy "Authenticated users can create orders"
  on public.orders for insert with check (true);

create policy "Users and staff can update orders"
  on public.orders for update using (true);

-- Satisfaction survey policies
create policy "Read surveys"
  on public.satisfaction_surveys for select using (true);

create policy "Insert surveys"
  on public.satisfaction_surveys for insert with check (true);

-- Enable Realtime broadcasts on orders & surveys
alter publication supabase_realtime add table public.orders;
alter publication supabase_realtime add table public.satisfaction_surveys;

-- Seed initial shop reviews
insert into public.shop_reviews (id, author_name, author_role, visit_context, rating, comment)
values
  ('rev-1', 'กิตติศักดิ์ วรวัฒน์', 'สถาปนิก', 'ช่วงเช้าวันธรรมดา · นั่งทำงาน', 5, 'แสงเช้าที่ส่องผ่านผ้าม่านลินินลงบนเคาน์เตอร์หินอ่อนทำให้ร้านสงบมาก สั่งดริปเมล็ดแม่จันใต้แล้วรู้สึกเหมือนได้พักใจก่อนเริ่มงาน กลิ่นกาแฟคั่วหอมฟุ้งทั้งร้านแต่ไม่ฉุน'),
  ('rev-2', 'พิมพ์ชนก เจริญสุข', 'นักออกแบบกราฟิก', 'บ่ายวันเสาร์ · รับที่ร้าน', 5, 'ชอบบรรยากาศโต๊ะไม้สักริมหน้าต่างที่สุดค่ะ มุมอ่านหนังสือเงียบกำลังดี เพลงคลอเบาๆ กาแฟเดอร์ตี้ละมุนมาก แยกชั้นสวยและไม่หวานเลี่ยนเลย'),
  ('rev-3', 'ธนพล อัศวเมธี', 'ลูกค้าประจำ', 'สั่งเมล็ดกาแฟ · จัดส่งถึงบ้าน', 5, 'สั่งเมล็ดคั่วกลางจากที่นี่ประจำ ระบบแจ้งเตือนเสียงเมื่อแพ็กของเสร็จช่วยได้มาก ไม่ต้องคอยรีเฟรชหน้าจอ และเมล็ดสดใหม่ทุกถุงจริงๆ คั่วไม่เกินสามวันก่อนส่ง')
on conflict (id) do nothing;
