-- ===== Eventos: topo da hierarquia =====
create table if not exists public.imersao_eventos (
  id uuid primary key default gen_random_uuid(),
  ano int not null default extract(year from now())::int check (ano between 2020 and 2100),
  seq int not null default 0,
  codigo text not null default '' unique,
  nome text not null check (char_length(btrim(nome)) between 2 and 80),
  datas text check (datas is null or char_length(datas) <= 60),
  local text check (local is null or char_length(local) <= 80),
  atual boolean not null default false,
  arquivado boolean not null default false,
  criado_em timestamptz not null default now(),
  criado_por uuid,
  unique (ano, seq)
);
create unique index if not exists imersao_eventos_um_atual on public.imersao_eventos (atual) where atual;

create table if not exists private.imersao_contador_ev (ano int primary key, ultimo int not null);
alter table private.imersao_contador_ev enable row level security;

create or replace function private.imersao_codigo_evento() returns trigger
language plpgsql security definer set search_path = '' as $$
declare u int;
begin
  if tg_op = 'INSERT' then
    insert into private.imersao_contador_ev as c (ano, ultimo) values (new.ano, 1)
    on conflict (ano) do update set ultimo = c.ultimo + 1 returning ultimo into u;
    new.seq := u;
    new.codigo := 'EV' || new.ano || '-' || lpad(u::text, 2, '0');
  else
    new.ano := old.ano; new.seq := old.seq; new.codigo := old.codigo;
  end if;
  return new;
end $$;
revoke all on function private.imersao_codigo_evento() from public;
drop trigger if exists imersao_codigo_evento on public.imersao_eventos;
create trigger imersao_codigo_evento before insert or update on public.imersao_eventos
  for each row execute function private.imersao_codigo_evento();

alter table public.imersao_eventos enable row level security;
drop policy if exists "ler eventos ativos" on public.imersao_eventos;
create policy "ler eventos ativos" on public.imersao_eventos for select to anon, authenticated using (not arquivado);
revoke all on public.imersao_eventos from anon, authenticated;
grant select (id, codigo, nome, datas, local, atual) on public.imersao_eventos to anon, authenticated;

insert into public.imersao_eventos (nome, ano, datas, local, atual)
select 'Imersão CGCX 2026', 2026, '17 e 18/12/2026', 'Sest/Senat Campinas', true
where not exists (select 1 from public.imersao_eventos);

-- dinâmicas ficam abaixo do evento
alter table public.imersao_dinamicas add column if not exists evento_id uuid references public.imersao_eventos(id) on delete restrict;
update public.imersao_dinamicas set evento_id = (select id from public.imersao_eventos order by criado_em limit 1) where evento_id is null;
alter table public.imersao_dinamicas alter column evento_id set not null;
create index if not exists imersao_dinamicas_evento_idx on public.imersao_dinamicas (evento_id, ordem);
alter table public.imersao_dinamicas drop column if exists evento;
revoke all on public.imersao_dinamicas from anon, authenticated;
grant select (id, evento_id, codigo, nome, tipo, quando, ordem, aberta, fase) on public.imersao_dinamicas to anon, authenticated;

-- lista de pessoas do sorteio também é por evento
alter table private.imersao_pessoas add column if not exists evento_id uuid references public.imersao_eventos(id) on delete cascade;
update private.imersao_pessoas set evento_id = (select id from public.imersao_eventos order by criado_em limit 1) where evento_id is null;
alter table private.imersao_pessoas alter column evento_id set not null;
alter table private.imersao_pessoas drop constraint if exists imersao_pessoas_pkey;
alter table private.imersao_pessoas add primary key (evento_id, id);

-- ===== Função do facilitador (versão com eventos) =====
create or replace function public.imersao_admin(p_token text, p_acao text, p_id uuid default null, p_valor text default null, p_dados jsonb default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  fid uuid := private.imersao_quem(p_token);
  d public.imersao_dinamicas%rowtype;
  ev public.imersao_eventos%rowtype;
  n int; cod text; evid uuid;
begin
  if fid is null then return to_jsonb('erro:sessão expirada'::text); end if;

  if p_acao = 'quem' then
    return to_jsonb((select nome from private.imersao_facilitadores where id = fid));

  -- eventos
  elsif p_acao = 'ev_listar' then
    return coalesce((select jsonb_agg(to_jsonb(x) - 'criado_por' order by x.ano desc, x.seq desc) from (
      select e.*, (select count(*) from public.imersao_dinamicas dd where dd.evento_id = e.id) as n_dinamicas
        from public.imersao_eventos e) x), '[]'::jsonb);
  elsif p_acao = 'ev_salvar' then
    if p_dados is null or char_length(btrim(coalesce(p_dados->>'nome',''))) < 2 then return to_jsonb('erro:Informe o nome do evento'::text); end if;
    if p_id is null then
      insert into public.imersao_eventos (ano, nome, datas, local, criado_por)
      values (coalesce((p_dados->>'ano')::int, extract(year from now())::int), btrim(p_dados->>'nome'), nullif(btrim(p_dados->>'datas'),''), nullif(btrim(p_dados->>'local'),''), fid)
      returning * into ev;
    else
      update public.imersao_eventos set nome = btrim(p_dados->>'nome'), datas = nullif(btrim(p_dados->>'datas'),''), local = nullif(btrim(p_dados->>'local'),'')
       where id = p_id returning * into ev;
      if not found then return to_jsonb('erro:Evento não encontrado'::text); end if;
    end if;
    return to_jsonb(ev) - 'criado_por';
  elsif p_acao = 'ev_atual' then
    if not exists (select 1 from public.imersao_eventos where id = p_id and not arquivado) then return to_jsonb('erro:Evento não encontrado ou arquivado'::text); end if;
    update public.imersao_eventos set atual = false where atual and id <> p_id;
    update public.imersao_eventos set atual = true where id = p_id;
  elsif p_acao = 'ev_arquivar' then
    update public.imersao_eventos set arquivado = (p_valor = 'sim'), atual = case when p_valor = 'sim' then false else atual end where id = p_id;
    if p_valor = 'sim' then update public.imersao_dinamicas set aberta = false where evento_id = p_id; end if;
  elsif p_acao = 'ev_excluir' then
    select * into ev from public.imersao_eventos where id = p_id;
    if not found or ev.codigo <> btrim(coalesce(p_valor,'')) then return to_jsonb('erro:O código digitado não confere'::text); end if;
    if exists (select 1 from public.imersao_dinamicas where evento_id = p_id) then return to_jsonb('erro:Exclua ou mova as dinâmicas deste evento antes'::text); end if;
    delete from public.imersao_eventos where id = p_id;

  -- respostas
  elsif p_acao = 'destacar' then
    update public.imersao_respostas set destaque = not destaque where id = p_id;
  elsif p_acao = 'ocultar' then
    update public.imersao_respostas set oculto = true where id = p_id;

  -- estado da dinâmica
  elsif p_acao in ('abrir','fechar') then
    update public.imersao_dinamicas set aberta = (p_acao = 'abrir') where id = p_id and tipo <> 'sorteio';
  elsif p_acao = 'fase' and p_valor in ('respostas','votacao','encerrada') then
    update public.imersao_dinamicas set fase = p_valor where id = p_id;
  elsif p_acao = 'limpar' then
    delete from public.imersao_respostas where dinamica_id = p_id;
    update public.imersao_dinamicas set fase = 'respostas' where id = p_id;

  -- cadastro de dinâmicas
  elsif p_acao = 'din_listar' then
    return coalesce((select jsonb_agg(to_jsonb(x) - 'criado_por' order by x.ano, x.ordem, x.seq) from (
      select di.*, (select count(*) from public.imersao_respostas rr where rr.dinamica_id = di.id) as n_respostas,
             (select count(*) from private.imersao_sorteios ss where ss.dinamica_id = di.id) as n_sorteios
        from public.imersao_dinamicas di where p_id is null or di.evento_id = p_id) x), '[]'::jsonb);
  elsif p_acao = 'din_salvar' then
    if p_dados is null or char_length(btrim(coalesce(p_dados->>'nome',''))) < 2 then return to_jsonb('erro:Informe o nome da dinâmica'::text); end if;
    if coalesce(p_dados->>'tipo','') not in ('sorteio','marcou','comunicacao','ccp') then return to_jsonb('erro:Tipo inválido'::text); end if;
    evid := coalesce((p_dados->>'evento_id')::uuid, (select id from public.imersao_eventos where atual));
    if evid is null or not exists (select 1 from public.imersao_eventos where id = evid) then return to_jsonb('erro:Escolha o evento da dinâmica'::text); end if;
    if p_id is null then
      insert into public.imersao_dinamicas (evento_id, ano, nome, tipo, quando, conduzem, descricao, ordem, sorteio_modo, sorteio_tamanho, sorteio_troca, criado_por)
      values (evid, coalesce((p_dados->>'ano')::int, (select ano from public.imersao_eventos where id = evid)), btrim(p_dados->>'nome'), p_dados->>'tipo',
              nullif(btrim(p_dados->>'quando'),''), nullif(btrim(p_dados->>'conduzem'),''), nullif(btrim(p_dados->>'descricao'),''),
              coalesce((p_dados->>'ordem')::int, (select coalesce(max(ordem),0) + 10 from public.imersao_dinamicas where evento_id = evid)),
              coalesce(p_dados->>'sorteio_modo','groups'), coalesce((p_dados->>'sorteio_tamanho')::int, 6), coalesce((p_dados->>'sorteio_troca')::boolean, false), fid)
      returning * into d;
    else
      update public.imersao_dinamicas set
        evento_id = evid,
        nome = btrim(p_dados->>'nome'), tipo = case when exists (select 1 from public.imersao_respostas rr where rr.dinamica_id = p_id) then tipo else p_dados->>'tipo' end,
        quando = nullif(btrim(p_dados->>'quando'),''), conduzem = nullif(btrim(p_dados->>'conduzem'),''),
        descricao = nullif(btrim(p_dados->>'descricao'),''),
        ordem = coalesce((p_dados->>'ordem')::int, ordem), sorteio_modo = coalesce(p_dados->>'sorteio_modo', sorteio_modo),
        sorteio_tamanho = coalesce((p_dados->>'sorteio_tamanho')::int, sorteio_tamanho), sorteio_troca = coalesce((p_dados->>'sorteio_troca')::boolean, sorteio_troca)
      where id = p_id returning * into d;
      if not found then return to_jsonb('erro:Dinâmica não encontrada'::text); end if;
    end if;
    return to_jsonb(d) - 'criado_por';
  elsif p_acao = 'din_arquivar' then
    update public.imersao_dinamicas set arquivada = (p_valor = 'sim'), aberta = false where id = p_id;

  -- pessoas do sorteio (por evento: p_id = evento)
  elsif p_acao = 'pessoas_listar' then
    return coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',nome,'div',divisao,'here',presente,'fac',facilitador) order by ordem) from private.imersao_pessoas where evento_id = p_id), '[]'::jsonb);
  elsif p_acao = 'pessoas_salvar' then
    if p_id is null or not exists (select 1 from public.imersao_eventos where id = p_id) then return to_jsonb('erro:Evento não encontrado'::text); end if;
    if jsonb_typeof(p_dados) is distinct from 'array' or jsonb_array_length(p_dados) > 200 then return to_jsonb('erro:Lista inválida'::text); end if;
    delete from private.imersao_pessoas where evento_id = p_id and id not in (select e->>'id' from jsonb_array_elements(p_dados) e);
    insert into private.imersao_pessoas (evento_id, id, nome, divisao, presente, facilitador, ordem)
    select p_id, e->>'id', left(coalesce(e->>'name',''), 60), left(coalesce(e->>'div','Outra'), 30), coalesce((e->>'here')::boolean, true), coalesce((e->>'fac')::boolean, false), o::int
      from jsonb_array_elements(p_dados) with ordinality t(e, o)
    on conflict (evento_id, id) do update set nome = excluded.nome, divisao = excluded.divisao, presente = excluded.presente, facilitador = excluded.facilitador, ordem = excluded.ordem;

  -- sorteios gravados
  elsif p_acao = 'sorteio_confirmar' then
    select * into d from public.imersao_dinamicas where id = p_id;
    if not found then return to_jsonb('erro:Dinâmica não encontrada'::text); end if;
    if jsonb_typeof(p_dados->'grupos') is distinct from 'array' or jsonb_array_length(p_dados->'grupos') = 0 then return to_jsonb('erro:Sorteio vazio'::text); end if;
    perform pg_advisory_xact_lock(hashtext('imersao_sorteio_' || p_id));
    select coalesce(max(numero),0) + 1 into n from private.imersao_sorteios where dinamica_id = p_id;
    cod := d.codigo || '-S' || n;
    update private.imersao_sorteios set vigente = false where dinamica_id = p_id;
    insert into private.imersao_sorteios (dinamica_id, numero, codigo, modo, tamanho, grupos, total, nova_regra, observacao, confirmado_por)
    values (p_id, n, cod, coalesce(p_dados->>'modo', d.sorteio_modo), coalesce((p_dados->>'tamanho')::int, d.sorteio_tamanho), p_dados->'grupos',
            (select coalesce(sum(jsonb_array_length(g)),0) from jsonb_array_elements(p_dados->'grupos') g),
            coalesce((p_dados->>'nova_regra')::boolean, false), nullif(left(btrim(coalesce(p_dados->>'observacao','')),300),''), fid);
    return to_jsonb(cod);
  elsif p_acao = 'sorteios_listar' then
    -- p_id = evento (ou nulo para todos)
    return coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'codigo',s.codigo,'dinamica_id',s.dinamica_id,'evento_id',d2.evento_id,'dinamica',d2.codigo || ' · ' || d2.nome,
        'numero',s.numero,'modo',s.modo,'tamanho',s.tamanho,'grupos',s.grupos,'total',s.total,'nova_regra',s.nova_regra,'observacao',s.observacao,
        'vigente',s.vigente,'confirmado_em',s.confirmado_em,'confirmado_por',f.nome) order by d2.ano, d2.ordem, s.numero)
      from private.imersao_sorteios s join public.imersao_dinamicas d2 on d2.id = s.dinamica_id
      left join private.imersao_facilitadores f on f.id = s.confirmado_por
      where p_id is null or d2.evento_id = p_id), '[]'::jsonb);
  else
    return to_jsonb('erro:ação inválida'::text);
  end if;
  return to_jsonb('ok'::text);
end $$;
revoke all on function public.imersao_admin(text, text, uuid, text, jsonb) from public;
grant execute on function public.imersao_admin(text, text, uuid, text, jsonb) to anon, authenticated;
