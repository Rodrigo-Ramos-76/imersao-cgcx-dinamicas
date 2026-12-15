-- ===== Cadastro de dinâmicas (código AAAA-XX) =====
create table if not exists public.imersao_dinamicas (
  id uuid primary key default gen_random_uuid(),
  ano int not null default extract(year from now())::int check (ano between 2020 and 2100),
  seq int not null default 0,
  codigo text not null default '' unique,
  nome text not null check (char_length(btrim(nome)) between 2 and 80),
  tipo text not null check (tipo in ('sorteio','marcou','comunicacao','ccp')),
  quando text check (quando is null or char_length(quando) <= 60),
  conduzem text check (conduzem is null or char_length(conduzem) <= 120),
  descricao text check (descricao is null or char_length(descricao) <= 400),
  evento text not null default 'Imersão CGCX 2026' check (char_length(evento) <= 80),
  ordem int not null default 0,
  aberta boolean not null default false,
  fase text not null default 'respostas' check (fase in ('respostas','votacao','encerrada')),
  sorteio_modo text not null default 'groups' check (sorteio_modo in ('pairs','groups')),
  sorteio_tamanho int not null default 6 check (sorteio_tamanho between 2 and 12),
  sorteio_troca boolean not null default false,
  arquivada boolean not null default false,
  criado_em timestamptz not null default now(),
  criado_por uuid,
  unique (ano, seq)
);

create or replace function private.imersao_codigo_dinamica() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    perform pg_advisory_xact_lock(hashtext('imersao_codigo_' || new.ano));
    select coalesce(max(seq), 0) + 1 into new.seq from public.imersao_dinamicas where ano = new.ano;
    new.codigo := new.ano || '-' || lpad(new.seq::text, 2, '0');
  else
    new.ano := old.ano; new.seq := old.seq; new.codigo := old.codigo; -- código nunca muda
  end if;
  return new;
end $$;
revoke all on function private.imersao_codigo_dinamica() from public;
drop trigger if exists imersao_codigo_dinamica on public.imersao_dinamicas;
create trigger imersao_codigo_dinamica before insert or update on public.imersao_dinamicas
  for each row execute function private.imersao_codigo_dinamica();

alter table public.imersao_dinamicas enable row level security;
drop policy if exists "ler dinamicas ativas" on public.imersao_dinamicas;
create policy "ler dinamicas ativas" on public.imersao_dinamicas for select to anon, authenticated using (not arquivada);
revoke all on public.imersao_dinamicas from anon, authenticated;
grant select (id, codigo, nome, tipo, quando, evento, ordem, aberta, fase) on public.imersao_dinamicas to anon, authenticated;

-- Dinâmicas da Imersão 2026 (ordem da agenda)
insert into public.imersao_dinamicas (ano, seq, codigo, nome, tipo, quando, conduzem, descricao, ordem, sorteio_modo, sorteio_tamanho, sorteio_troca)
select * from (values
  (2026, 0, '', 'Quebra-gelo · Uma mudança, um aprendizado', 'sorteio', 'Dia 1', 'Bruna e Marina', 'Duplas com alguém de outra divisão. Com número ímpar, forma-se um trio.', 10, 'pairs', 2, false),
  (2026, 0, '', 'Desafio da torre', 'sorteio', 'Dia 1', 'Bruna e Marina', 'Grupos de 3 pessoas, de divisões diferentes. A mudança de regra fica com o facilitador; "Nova regra" troca uma pessoa de cada grupo, se quiser uma segunda virada.', 20, 'groups', 3, true),
  (2026, 0, '', 'O que mais te marcou hoje?', 'marcou', 'Fim do Dia 1', 'Rodrigo', null, 30, 'groups', 6, false),
  (2026, 0, '', 'Comunicação entre áreas', 'comunicacao', 'Dia 2', 'Rodrigo, Bruna e Marina', 'Grupos mistos para levantar causas e propostas sobre comunicação entre coordenadorias e divisões.', 40, 'groups', 6, false),
  (2026, 0, '', 'Começar · Continuar · Parar 2026', 'ccp', 'Dia 2', 'Rodrigo, Bruna e Marina', 'Grupos de 5 a 6 para agrupar as ideias nos 7 temas e escolher as 3 mais importantes de cada coluna.', 50, 'groups', 6, false)
) v(ano, seq, codigo, nome, tipo, quando, conduzem, descricao, ordem, sorteio_modo, sorteio_tamanho, sorteio_troca)
where not exists (select 1 from public.imersao_dinamicas);

-- ===== Respostas e votos passam a ser por dinâmica =====
delete from public.imersao_votos; delete from public.imersao_respostas; -- só havia testes
alter table public.imersao_respostas add column if not exists dinamica_id uuid references public.imersao_dinamicas(id) on delete cascade;
alter table public.imersao_respostas alter column dinamica_id set not null;
create index if not exists imersao_respostas_dinid_idx on public.imersao_respostas (dinamica_id, created_at);
alter table public.imersao_votos add column if not exists dinamica_id uuid references public.imersao_dinamicas(id) on delete cascade;
create index if not exists imersao_votos_dinid_idx on public.imersao_votos (dinamica_id);

create or replace function private.imersao_resposta_tipo() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  select d.tipo into new.dinamica from public.imersao_dinamicas d where d.id = new.dinamica_id;
  return new;
end $$;
revoke all on function private.imersao_resposta_tipo() from public;
drop trigger if exists imersao_resposta_tipo on public.imersao_respostas;
create trigger imersao_resposta_tipo before insert on public.imersao_respostas
  for each row execute function private.imersao_resposta_tipo();

create or replace function private.imersao_limite_votos() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  select r.dinamica_id into new.dinamica_id from public.imersao_respostas r where r.id = new.resposta_id;
  if (select count(*) from public.imersao_votos v where v.votante = new.votante and v.dinamica_id = new.dinamica_id) >= 3 then
    raise exception 'limite de 3 votos';
  end if;
  return new;
end $$;

drop policy if exists "enviar resposta" on public.imersao_respostas;
create policy "enviar resposta" on public.imersao_respostas for insert to anon, authenticated
  with check (destaque = false and oculto = false and (
    (dinamica = 'marcou' and etapa in ('palavra','frase')) or
    (dinamica = 'comunicacao' and etapa in ('reconhecer','entender','agir')) or
    (dinamica = 'ccp' and etapa in ('continuar','parar','comecar'))
  ) and (etapa <> 'reconhecer' or texto in ('sim','em parte','nao'))
  and exists (select 1 from public.imersao_dinamicas d where d.id = dinamica_id and d.aberta));

drop policy if exists "votar em destaque" on public.imersao_votos;
create policy "votar em destaque" on public.imersao_votos for insert to anon, authenticated
  with check (exists (
    select 1 from public.imersao_respostas r join public.imersao_dinamicas d on d.id = r.dinamica_id
     where r.id = resposta_id and r.destaque and not r.oculto and d.tipo = 'ccp' and d.fase = 'votacao' and d.aberta));

drop table if exists public.imersao_config;

-- ===== Pessoas (lista do sorteio) e sorteios confirmados =====
create table if not exists private.imersao_pessoas (
  id text primary key check (char_length(id) between 1 and 40),
  nome text not null check (char_length(nome) <= 60),
  divisao text not null default 'Outra' check (char_length(divisao) <= 30),
  presente boolean not null default true,
  facilitador boolean not null default false,
  ordem int not null default 0
);
alter table private.imersao_pessoas enable row level security;
insert into private.imersao_pessoas (id, nome, divisao, facilitador, ordem)
select 'p' || n, nome, div, fac, n from (values
  (0,'Rodrigo Ramos','Coordenação',true),(1,'Bruna','Coordenação',true),(2,'Marina Hernandes','Coordenação',true),
  (3,'Thábata','DRE',false),(4,'Amanda','DRE',false),(5,'Victor','DAD',false),(6,'Sueli Galvão','DAD',false),
  (7,'Larissa','DMQA',false),(8,'Frank','DMQA',false),(9,'Valentina Haag','DPDH',false),(10,'Rodrigo Sene','DPDH',false),
  (11,'Luciana','DPNA',false),(12,'Gloria','DPNA',false),(13,'Gabriel','DADE',false),(14,'Felipe','DADE',false)
) v(n, nome, div, fac)
where not exists (select 1 from private.imersao_pessoas);

create table if not exists private.imersao_sorteios (
  id uuid primary key default gen_random_uuid(),
  dinamica_id uuid not null references public.imersao_dinamicas(id) on delete cascade,
  numero int not null,
  codigo text not null unique,
  modo text not null,
  tamanho int not null,
  grupos jsonb not null,
  total int not null,
  nova_regra boolean not null default false,
  observacao text check (observacao is null or char_length(observacao) <= 300),
  vigente boolean not null default true,
  confirmado_em timestamptz not null default now(),
  confirmado_por uuid references private.imersao_facilitadores(id) on delete set null,
  unique (dinamica_id, numero)
);
alter table private.imersao_sorteios enable row level security;
create index if not exists imersao_sorteios_din_idx on private.imersao_sorteios (dinamica_id, numero);
