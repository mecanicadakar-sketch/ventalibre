-- Venta Libre App: pegá todo este archivo en el SQL Editor de Neon y ejecutalo una vez.

create table if not exists users (
  id            serial primary key,
  email         text unique not null,
  password_hash text not null,
  plan          text not null default 'gratis' check (plan in ('gratis','emprendedor','empresario')),
  status        text not null default 'active' check (status in ('active','suspended')),
  created_at    timestamptz not null default now()
);

create table if not exists stores (
  id         serial primary key,
  user_id    int unique not null references users(id) on delete cascade,
  slug       text unique not null,
  name       text not null,
  tagline    text not null default '',
  whatsapp   text not null default '',
  hours      text not null default '',
  accent     text not null default '#2547F5',
  created_at timestamptz not null default now()
);

create table if not exists categories (
  id       serial primary key,
  store_id int not null references stores(id) on delete cascade,
  name     text not null
);
create index if not exists categories_store_idx on categories(store_id);

create table if not exists products (
  id              serial primary key,
  store_id        int not null references stores(id) on delete cascade,
  category_id     int references categories(id) on delete set null,
  name            text not null,
  price           bigint not null default 0,
  description     text not null default '',
  photos          jsonb not null default '[]',
  variant_name    text not null default '',
  variant_options text not null default '',
  stock           int,
  active          boolean not null default true,
  created_at      timestamptz not null default now()
);
create index if not exists products_store_idx on products(store_id);

create table if not exists orders (
  id         serial primary key,
  store_id   int not null references stores(id) on delete cascade,
  customer   text not null default '',
  phone      text not null default '',
  notes      text not null default '',
  items      jsonb not null,
  total      bigint not null default 0,
  status     text not null default 'pendiente' check (status in ('pendiente','entregado','cancelado')),
  created_at timestamptz not null default now()
);
create index if not exists orders_store_idx on orders(store_id, created_at desc);
