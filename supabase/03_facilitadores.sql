-- Nome/apelido opcional do participante
alter table public.imersao_respostas add column if not exists autor text
  check (autor is null or char_length(btrim(autor)) between 1 and 40);

-- Cadastro e sessões dos facilitadores (fora do schema exposto)
create table if not exists private.imersao_facilitadores (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(btrim(nome)) between 2 and 60),
  email text not null unique check (email = lower(btrim(email)) and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  senha_hash text not null,
  falhas int not null default 0,
  bloqueado_ate timestamptz,
  criado_em timestamptz not null default now()
);
create table if not exists private.imersao_sessoes (
  token_hash text primary key,
  facilitador_id uuid not null references private.imersao_facilitadores(id) on delete cascade,
  expira_em timestamptz not null
);
create index if not exists imersao_sessoes_fac_idx on private.imersao_sessoes (facilitador_id);
alter table private.imersao_facilitadores enable row level security;
alter table private.imersao_sessoes enable row level security;

-- O PIN antigo passa a ser o "código de cadastro" (mesmo hash e mesma trava contra tentativas)
drop function if exists public.imersao_admin(text, text, uuid, text);

create or replace function private.imersao_nova_sessao(p_fac uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare t text := encode(extensions.gen_random_bytes(32), 'hex');
begin
  delete from private.imersao_sessoes where expira_em < now();
  insert into private.imersao_sessoes values (encode(extensions.digest(t, 'sha256'), 'hex'), p_fac, now() + interval '3 days');
  return t;
end $$;

create or replace function private.imersao_quem(p_token text) returns uuid
language sql stable security definer set search_path = '' as $$
  select s.facilitador_id from private.imersao_sessoes s
   where p_token is not null and s.token_hash = encode(extensions.digest(p_token, 'sha256'), 'hex') and s.expira_em > now();
$$;

create or replace function public.imersao_cadastrar(p_nome text, p_email text, p_senha text, p_codigo text)
returns text language plpgsql security definer set search_path = '' as $$
declare a private.imersao_admin%rowtype; e text := lower(btrim(coalesce(p_email,''))); fid uuid;
begin
  select * into a from private.imersao_admin where id = 1 for update;
  if a.pin_hash is null then return 'erro:Cadastro não configurado'; end if;
  if a.falhas >= 10 and a.ultima_falha > now() - interval '15 minutes' then
    return 'erro:Cadastro bloqueado por 15 minutos após tentativas erradas';
  end if;
  if p_codigo is null or extensions.crypt(p_codigo, a.pin_hash) <> a.pin_hash then
    update private.imersao_admin set falhas = case when a.ultima_falha > now() - interval '15 minutes' then a.falhas + 1 else 1 end, ultima_falha = now() where id = 1;
    return 'erro:Código de cadastro inválido';
  end if;
  if char_length(btrim(coalesce(p_nome,''))) < 2 then return 'erro:Informe seu nome'; end if;
  if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then return 'erro:E-mail inválido'; end if;
  if char_length(coalesce(p_senha,'')) < 8 then return 'erro:A senha precisa ter pelo menos 8 caracteres'; end if;
  if exists (select 1 from private.imersao_facilitadores where email = e) then return 'erro:Este e-mail já tem cadastro. Use Entrar'; end if;
  insert into private.imersao_facilitadores (nome, email, senha_hash)
    values (left(btrim(p_nome), 60), e, extensions.crypt(p_senha, extensions.gen_salt('bf', 10))) returning id into fid;
  return private.imersao_nova_sessao(fid);
end $$;

create or replace function public.imersao_entrar(p_email text, p_senha text)
returns text language plpgsql security definer set search_path = '' as $$
declare f private.imersao_facilitadores%rowtype;
begin
  select * into f from private.imersao_facilitadores where email = lower(btrim(coalesce(p_email,''))) for update;
  if not found then return 'erro:E-mail ou senha incorretos'; end if;
  if f.bloqueado_ate > now() then return 'erro:Acesso bloqueado por 15 minutos após tentativas erradas'; end if;
  if p_senha is null or extensions.crypt(p_senha, f.senha_hash) <> f.senha_hash then
    update private.imersao_facilitadores
       set falhas = case when f.falhas + 1 >= 8 then 0 else f.falhas + 1 end,
           bloqueado_ate = case when f.falhas + 1 >= 8 then now() + interval '15 minutes' else null end
     where id = f.id;
    return 'erro:E-mail ou senha incorretos';
  end if;
  if f.falhas <> 0 then update private.imersao_facilitadores set falhas = 0 where id = f.id; end if;
  return private.imersao_nova_sessao(f.id);
end $$;

create or replace function public.imersao_sair(p_token text)
returns text language sql security definer set search_path = '' as $$
  delete from private.imersao_sessoes where token_hash = encode(extensions.digest(coalesce(p_token,''), 'sha256'), 'hex');
  select 'ok'::text;
$$;

create or replace function public.imersao_admin(p_token text, p_acao text, p_id uuid default null, p_valor text default null)
returns text language plpgsql security definer set search_path = '' as $$
declare fid uuid := private.imersao_quem(p_token);
begin
  if fid is null then return 'erro:sessão expirada'; end if;
  if p_acao = 'quem' then return (select nome from private.imersao_facilitadores where id = fid);
  elsif p_acao = 'destacar' then
    update public.imersao_respostas set destaque = not destaque where id = p_id; return 'ok';
  elsif p_acao = 'ocultar' then
    update public.imersao_respostas set oculto = true where id = p_id; return 'ok';
  elsif p_acao = 'fase' and p_valor in ('respostas','votacao','encerrada') then
    update public.imersao_config set valor = p_valor where chave = 'fase_ccp'; return 'ok';
  elsif p_acao = 'limpar' and p_valor in ('marcou','comunicacao','ccp') then
    delete from public.imersao_respostas where dinamica = p_valor;
    if p_valor = 'ccp' then update public.imersao_config set valor = 'respostas' where chave = 'fase_ccp'; end if;
    return 'ok';
  end if;
  return 'erro:ação inválida';
end $$;

revoke all on function private.imersao_nova_sessao(uuid) from public;
revoke all on function private.imersao_quem(text) from public;
revoke all on function public.imersao_cadastrar(text, text, text, text) from public;
revoke all on function public.imersao_entrar(text, text) from public;
revoke all on function public.imersao_sair(text) from public;
revoke all on function public.imersao_admin(text, text, uuid, text) from public;
grant execute on function public.imersao_cadastrar(text, text, text, text) to anon, authenticated;
grant execute on function public.imersao_entrar(text, text) to anon, authenticated;
grant execute on function public.imersao_sair(text) to anon, authenticated;
grant execute on function public.imersao_admin(text, text, uuid, text) to anon, authenticated;
