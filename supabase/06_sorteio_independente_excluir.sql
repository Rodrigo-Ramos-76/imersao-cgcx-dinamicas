-- contador por ano: códigos AAAA-XX nunca são reutilizados, mesmo após exclusão
create table if not exists private.imersao_contador (ano int primary key, ultimo int not null);
alter table private.imersao_contador enable row level security;
insert into private.imersao_contador (ano, ultimo)
select ano, max(seq) from public.imersao_dinamicas group by ano
on conflict (ano) do update set ultimo = greatest(private.imersao_contador.ultimo, excluded.ultimo);

create or replace function private.imersao_codigo_dinamica() returns trigger
language plpgsql security definer set search_path = '' as $$
declare u int;
begin
  if tg_op = 'INSERT' then
    insert into private.imersao_contador as c (ano, ultimo)
    values (new.ano, coalesce((select max(seq) from public.imersao_dinamicas where ano = new.ano), 0) + 1)
    on conflict (ano) do update set ultimo = greatest(c.ultimo, (select coalesce(max(seq),0) from public.imersao_dinamicas where ano = new.ano)) + 1
    returning ultimo into u;
    new.seq := u;
    new.codigo := new.ano || '-' || lpad(u::text, 2, '0');
  else
    new.ano := old.ano; new.seq := old.seq; new.codigo := old.codigo;
  end if;
  return new;
end $$;
revoke all on function private.imersao_codigo_dinamica() from public;

-- exclusão de dinâmica: só com sessão de facilitador e o código digitado como confirmação.
-- Respostas, votos e sorteios da dinâmica saem junto (on delete cascade).
create or replace function public.imersao_excluir_dinamica(p_token text, p_id uuid, p_codigo text)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if private.imersao_quem(p_token) is null then return to_jsonb('erro:sessão expirada'::text); end if;
  if not exists (select 1 from public.imersao_dinamicas where id = p_id and codigo = btrim(coalesce(p_codigo,''))) then
    return to_jsonb('erro:O código digitado não confere'::text);
  end if;
  delete from public.imersao_dinamicas where id = p_id;
  return to_jsonb('ok'::text);
end $$;
revoke all on function public.imersao_excluir_dinamica(text, uuid, text) from public;
grant execute on function public.imersao_excluir_dinamica(text, uuid, text) to anon, authenticated;
