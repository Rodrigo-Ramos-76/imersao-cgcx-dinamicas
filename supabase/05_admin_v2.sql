drop function if exists public.imersao_admin(text, text, uuid, text);

create or replace function public.imersao_admin(p_token text, p_acao text, p_id uuid default null, p_valor text default null, p_dados jsonb default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  fid uuid := private.imersao_quem(p_token);
  d public.imersao_dinamicas%rowtype;
  n int; cod text; r jsonb;
begin
  if fid is null then return to_jsonb('erro:sessão expirada'::text); end if;

  if p_acao = 'quem' then
    return to_jsonb((select nome from private.imersao_facilitadores where id = fid));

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
        from public.imersao_dinamicas di) x), '[]'::jsonb);
  elsif p_acao = 'din_salvar' then
    if p_dados is null or char_length(btrim(coalesce(p_dados->>'nome',''))) < 2 then return to_jsonb('erro:Informe o nome da dinâmica'::text); end if;
    if coalesce(p_dados->>'tipo','') not in ('sorteio','marcou','comunicacao','ccp') then return to_jsonb('erro:Tipo inválido'::text); end if;
    if p_id is null then
      insert into public.imersao_dinamicas (ano, nome, tipo, quando, conduzem, descricao, evento, ordem, sorteio_modo, sorteio_tamanho, sorteio_troca, criado_por)
      values (coalesce((p_dados->>'ano')::int, extract(year from now())::int), btrim(p_dados->>'nome'), p_dados->>'tipo',
              nullif(btrim(p_dados->>'quando'),''), nullif(btrim(p_dados->>'conduzem'),''), nullif(btrim(p_dados->>'descricao'),''),
              coalesce(nullif(btrim(p_dados->>'evento'),''), 'Imersão CGCX ' || extract(year from now())::int),
              coalesce((p_dados->>'ordem')::int, (select coalesce(max(ordem),0) + 10 from public.imersao_dinamicas)),
              coalesce(p_dados->>'sorteio_modo','groups'), coalesce((p_dados->>'sorteio_tamanho')::int, 6), coalesce((p_dados->>'sorteio_troca')::boolean, false), fid)
      returning * into d;
    else
      update public.imersao_dinamicas set
        nome = btrim(p_dados->>'nome'), tipo = case when exists (select 1 from public.imersao_respostas rr where rr.dinamica_id = p_id) then tipo else p_dados->>'tipo' end,
        quando = nullif(btrim(p_dados->>'quando'),''), conduzem = nullif(btrim(p_dados->>'conduzem'),''),
        descricao = nullif(btrim(p_dados->>'descricao'),''), evento = coalesce(nullif(btrim(p_dados->>'evento'),''), evento),
        ordem = coalesce((p_dados->>'ordem')::int, ordem), sorteio_modo = coalesce(p_dados->>'sorteio_modo', sorteio_modo),
        sorteio_tamanho = coalesce((p_dados->>'sorteio_tamanho')::int, sorteio_tamanho), sorteio_troca = coalesce((p_dados->>'sorteio_troca')::boolean, sorteio_troca)
      where id = p_id returning * into d;
      if not found then return to_jsonb('erro:Dinâmica não encontrada'::text); end if;
    end if;
    return to_jsonb(d) - 'criado_por';
  elsif p_acao = 'din_arquivar' then
    update public.imersao_dinamicas set arquivada = (p_valor = 'sim'), aberta = false where id = p_id;

  -- pessoas do sorteio
  elsif p_acao = 'pessoas_listar' then
    return coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',nome,'div',divisao,'here',presente,'fac',facilitador) order by ordem) from private.imersao_pessoas), '[]'::jsonb);
  elsif p_acao = 'pessoas_salvar' then
    if jsonb_typeof(p_dados) <> 'array' or jsonb_array_length(p_dados) > 200 then return to_jsonb('erro:Lista inválida'::text); end if;
    delete from private.imersao_pessoas where id not in (select e->>'id' from jsonb_array_elements(p_dados) e);
    insert into private.imersao_pessoas (id, nome, divisao, presente, facilitador, ordem)
    select e->>'id', left(coalesce(e->>'name',''), 60), left(coalesce(e->>'div','Outra'), 30), coalesce((e->>'here')::boolean, true), coalesce((e->>'fac')::boolean, false), o::int
      from jsonb_array_elements(p_dados) with ordinality t(e, o)
    on conflict (id) do update set nome = excluded.nome, divisao = excluded.divisao, presente = excluded.presente, facilitador = excluded.facilitador, ordem = excluded.ordem;

  -- sorteios confirmados
  elsif p_acao = 'sorteio_confirmar' then
    select * into d from public.imersao_dinamicas where id = p_id;
    if not found then return to_jsonb('erro:Dinâmica não encontrada'::text); end if;
    if jsonb_typeof(p_dados->'grupos') <> 'array' or jsonb_array_length(p_dados->'grupos') = 0 then return to_jsonb('erro:Sorteio vazio'::text); end if;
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
    return coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'codigo',s.codigo,'dinamica_id',s.dinamica_id,'dinamica',d2.codigo || ' · ' || d2.nome,
        'numero',s.numero,'modo',s.modo,'tamanho',s.tamanho,'grupos',s.grupos,'total',s.total,'nova_regra',s.nova_regra,'observacao',s.observacao,
        'vigente',s.vigente,'confirmado_em',s.confirmado_em,'confirmado_por',f.nome) order by d2.ano, d2.ordem, s.numero)
      from private.imersao_sorteios s join public.imersao_dinamicas d2 on d2.id = s.dinamica_id
      left join private.imersao_facilitadores f on f.id = s.confirmado_por
      where p_id is null or s.dinamica_id = p_id), '[]'::jsonb);
  else
    return to_jsonb('erro:ação inválida'::text);
  end if;
  return to_jsonb('ok'::text);
end $$;
revoke all on function public.imersao_admin(text, text, uuid, text, jsonb) from public;
grant execute on function public.imersao_admin(text, text, uuid, text, jsonb) to anon, authenticated;
