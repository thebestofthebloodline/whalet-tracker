-- Tokens table (cache layer for DexScreener data)
create table tokens (
  address text primary key,
  name text not null,
  ticker text not null,
  image_url text,
  market_cap numeric not null default 0,
  last_updated timestamptz default now()
);

-- Whale buys table
create table whale_buys (
  id uuid default gen_random_uuid() primary key,
  token_address text not null references tokens(address) on delete cascade,
  buyer_wallet text not null,
  buy_amount_sol numeric not null,
  buy_amount_usd numeric not null,
  market_cap numeric not null,
  tx_signature text unique not null,
  created_at timestamptz default now()
);

-- Indexes for fast queries
create index idx_whale_buys_token on whale_buys(token_address);
create index idx_whale_buys_wallet on whale_buys(buyer_wallet);
create index idx_whale_buys_created on whale_buys(created_at desc);
create index idx_whale_buys_amount on whale_buys(buy_amount_usd desc);
create index idx_tokens_mcap on tokens(market_cap desc);

-- Enable Realtime for whale_buys
alter publication supabase_realtime add table whale_buys;

-- RLS policies (public read, service-role write)
alter table tokens enable row level security;
alter table whale_buys enable row level security;

create policy "Public read tokens" on tokens for select using (true);
create policy "Service write tokens" on tokens for all using (true);

create policy "Public read whale_buys" on whale_buys for select using (true);
create policy "Service write whale_buys" on whale_buys for all using (true);
