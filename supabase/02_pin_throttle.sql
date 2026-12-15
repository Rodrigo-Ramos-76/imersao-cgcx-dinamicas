alter table private.imersao_admin add column if not exists falhas int not null default 0;
alter table private.imersao_admin add column if not exists ultima_falha timestamptz;

create or replace function public.imersao_admin(p_pin text, p_acao text, p_id uuid default null, p_valor text default null)
returns text language plpgsql security definer set search_path = '' as $$
declare a private.imersao_admin%rowtype;
begin
  select * into a from private.imersao_admin where id = 1 for update;
  if a.pin_hash is null then return 'erro:PIN não configurado'; end if;
  if a.falhas >= 10 and a.ultima_falha > now() - interval '15 minutes' then
    return 'erro:PIN bloqueado por 15 minutos após tentativas erradas';
  end if;
  if p_pin is null or extensions.crypt(p_pin, a.pin_hash) <> a.pin_hash then
    update private.imersao_admin
       set falhas = case when a.ultima_falha > now() - interval '15 minutes' then a.falhas + 1 else 1 end,
           ultima_falha = now()
     where id = 1;
    return 'erro:PIN inválido';
  end if;
  update private.imersao_admin set falhas = 0 where id = 1 and a.falhas <> 0;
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
  return 'erro:ação inválida';
end $$;
revoke all on function public.imersao_admin(text, text, uuid, text) from public;
grant execute on function public.imersao_admin(text, text, uuid, text) to anon, authenticated;
