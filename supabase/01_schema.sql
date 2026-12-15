-- Imersão CGCX 2026 · dinâmicas ao vivo
create extension if not exists pgcrypto with schema extensions;
create schema if not exists private;
revoke all on schema private from anon, authenticated;

create table if not exists private.imersao_admin (id int primary key default 1 check (id = 1), pin_hash text not null);

create table if not exists public.imersao_respostas (
  id uuid primary key default gen_random_uuid(),
  dinamica text not null check (dinamica in ('marcou','comunicacao','ccp')),
  etapa text not null check (etapa in ('palavra','frase','reconhecer','entender','agir','continuar','parar','comecar')),
  tema text check (tema is null or char_length(tema) <= 60),
  grupo smallint check (grupo is null or grupo between 1 and 30),
  texto text not null check (char_length(btrim(texto)) between 1 and 280),
  destaque boolean not null default false,
  oculto boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists imersao_respostas_din_idx on public.imersao_respostas (dinamica, created_at);

create table if not exists public.imersao_votos (
  id uuid primary key default gen_random_uuid(),
  resposta_id uuid not null references public.imersao_respostas(id) on delete cascade,
  votante text not null check (char_length(votante) between 8 and 64),
  created_at timestamptz not null default now(),
  unique (resposta_id, votante)
);
create index if not exists imersao_votos_resp_idx on public.imersao_votos (resposta_id);
create index if not exists imersao_votos_vot_idx on public.imersao_votos (votante);

create table if not exists public.imersao_config (
  chave text primary key,
  valor text not null
);
insert into public.imersao_config (chave, valor) values ('fase_ccp','respostas') on conflict do nothing;

alter table public.imersao_respostas enable row level security;
alter table public.imersao_votos enable row level security;
alter table public.imersao_config enable row level security;
alter table private.imersao_admin enable row level security;

drop policy if exists "ler respostas visiveis" on public.imersao_respostas;
create policy "ler respostas visiveis" on public.imersao_respostas for select to anon, authenticated using (oculto = false);
drop policy if exists "enviar resposta" on public.imersao_respostas;
create policy "enviar resposta" on public.imersao_respostas for insert to anon, authenticated
  with check (destaque = false and oculto = false and (
    (dinamica = 'marcou' and etapa in ('palavra','frase')) or
    (dinamica = 'comunicacao' and etapa in ('reconhecer','entender','agir')) or
    (dinamica = 'ccp' and etapa in ('continuar','parar','comecar'))
  ) and (etapa <> 'reconhecer' or texto in ('sim','em parte','nao')));

drop policy if exists "ler votos" on public.imersao_votos;
create policy "ler votos" on public.imersao_votos for select to anon, authenticated using (true);
drop policy if exists "votar em destaque" on public.imersao_votos;
create policy "votar em destaque" on public.imersao_votos for insert to anon, authenticated
  with check (
    exists (select 1 from public.imersao_respostas r where r.id = resposta_id and r.destaque and not r.oculto and r.dinamica = 'ccp')
    and exists (select 1 from public.imersao_config c where c.chave = 'fase_ccp' and c.valor = 'votacao')
  );

drop policy if exists "ler config" on public.imersao_config;
create policy "ler config" on public.imersao_config for select to anon, authenticated using (true);

grant usage on schema public to anon, authenticated;
grant select, insert on public.imersao_respostas to anon, authenticated;
grant select, insert on public.imersao_votos to anon, authenticated;
grant select on public.imersao_config to anon, authenticated;

-- no máximo 3 votos por pessoa
create or replace function private.imersao_limite_votos() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.imersao_votos v where v.votante = new.votante) >= 3 then
    raise exception 'limite de 3 votos';
  end if;
  return new;
end $$;
drop trigger if exists imersao_limite_votos on public.imersao_votos;
create trigger imersao_limite_votos before insert on public.imersao_votos
  for each row execute function private.imersao_limite_votos();

-- ações do facilitador, protegidas por PIN
create or replace function public.imersao_admin(p_pin text, p_acao text, p_id uuid default null, p_valor text default null)
returns text language plpgsql security definer set search_path = '' as $$
declare h text;
begin
  select pin_hash into h from private.imersao_admin where id = 1;
  if h is null or p_pin is null or extensions.crypt(p_pin, h) <> h then
    raise exception 'PIN inválido';
  end if;
  if p_acao = 'verificar' then return 'ok';
  elsif p_acao = 'destacar' then
    update public.imersao_respostas set destaque = not destaque where id = p_id; return 'ok';
  elsif p_acao = 'ocultar' then
    update public.imersao_respostas set oculto = true where id = p_id; return 'ok';
  elsif p_acao = 'fase' and p_valor in ('respostas','votacao','encerrada') then
    update public.imersao_config set valor = p_valor where chave = 'fase_ccp'; return 'ok';
  elsif p_acao = 'limpar' and p_valor in ('marcou','comunicacao','ccp') then
    delete from public.imersao_respostas where dinamica = p_valor; return 'ok';
  end if;
  raise exception 'ação inválida';
end $$;
revoke all on function public.imersao_admin(text, text, uuid, text) from public;
grant execute on function public.imersao_admin(text, text, uuid, text) to anon, authenticated;
revoke all on function private.imersao_limite_votos() from public;
