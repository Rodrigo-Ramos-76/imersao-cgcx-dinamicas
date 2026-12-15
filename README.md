# Dinâmicas ao vivo · Imersão CGCX 2026

Duas páginas, publicadas na mesma pasta:

- **`index.html` · participantes.** Abrem pelo QR code ou link `?d=AAAA-XX` (ex.: `?d=2026-03`). Entram com nome/apelido ou anônimos. Veem só as dinâmicas com respostas; as fechadas aparecem com cadeado.
- **`facilitador.html` · facilitadores.** Login com cadastro (código de cadastro). Abas de todas as dinâmicas + **Cadastro**.

## Hierarquia
**Evento** (código EVAAAA-XX) → **dinâmicas** (AAAA-XX) → respostas, votos e **sorteios** (AAAA-XX-Sn). A lista de pessoas do sorteio também é por evento. O facilitador escolhe no cabeçalho o evento em que trabalha; o evento marcado como **atual** é o que os participantes veem.

## Código das dinâmicas
Cada dinâmica cadastrada recebe o código **AAAA-XX** (ano + sequencial, gerado no banco e imutável). Cadastro inicial:

| Código | Dinâmica | Tipo |
|---|---|---|
| 2026-01 | Quebra-gelo · Uma mudança, um aprendizado | Sorteio (duplas) |
| 2026-02 | Desafio da torre | Sorteio (trios, com "Nova regra") |
| 2026-03 | O que mais te marcou hoje? | Nuvem de palavras |
| 2026-04 | Comunicação entre áreas | Votação, causas e ações |
| 2026-05 | Começar · Continuar · Parar 2026 | Mural e priorização |

## Sorteio de grupos
Na aba de cada dinâmica (vista "Sorteio de grupos"): sortear (mistura divisões e evita repetir quem já ficou junto), suspense com som, tela cheia, nova regra. **Confirmar sorteio** grava os grupos com o código **AAAA-XX-Sn**; o último fica vigente e os anteriores continuam no registro. A lista de participantes do sorteio fica no servidor e vale para todas as dinâmicas.

## Banco (Supabase `iauunfogcpikzjlvquje`)
- `public.imersao_dinamicas` (cadastro; leitura pública só das ativas e de colunas não sensíveis).
- `public.imersao_respostas` e `public.imersao_votos` (por `dinamica_id`; RLS: só insere em dinâmica aberta; 3 votos por pessoa por dinâmica).
- `private.imersao_facilitadores`, `imersao_sessoes`, `imersao_pessoas`, `imersao_sorteios`, `imersao_admin` (código de cadastro) — sem acesso público; tudo passa pela função `imersao_admin` com sessão válida.

Trocar o código de cadastro: `update private.imersao_admin set pin_hash = extensions.crypt('NOVO_CODIGO', extensions.gen_salt('bf', 10)), falhas = 0 where id = 1;`

Fonte: `src/` (shell, CSS, JS) e `build.py`. Esquema: `supabase/01..05`. QR code: qrcode-generator 2.0.4 (MIT).
