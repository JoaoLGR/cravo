# Cravo

MVP de bolões, palpites e ranking entre amigos, construído com Next.js App Router, TypeScript, Tailwind CSS, Supabase e integração server-side com TheSportsDB.

## Rodando localmente

1. Instale as dependências:

```bash
npm install
```

2. Copie as variáveis de ambiente:

```bash
cp .env.example .env.local
```

3. Preencha as chaves do Supabase e da TheSportsDB em `.env.local`.

4. Rode o projeto:

```bash
npm run dev
```

5. Aplique o schema em `supabase/schema.sql` no SQL Editor do Supabase.

## Variáveis

- `NEXT_PUBLIC_SUPABASE_URL`: URL pública do projeto Supabase.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: chave anon pública do Supabase.
- `SUPABASE_SERVICE_ROLE_KEY`: chave server-side para sincronização e rotas administrativas. Nunca exponha no cliente.
- `THESPORTSDB_API_KEY`: chave da TheSportsDB, usada apenas no servidor.
- `APP_TIMEZONE`: fuso padrão de exibição do MVP.

## Deploy na Vercel

1. Suba o repositório para o GitHub.
2. Importe o projeto na Vercel.
3. Configure as variáveis de ambiente acima.
4. Garanta que o domínio `www.thesportsdb.com` esteja permitido em `next.config.mjs`.
5. Rode `npm run build` localmente antes do primeiro deploy para validar tipos e rotas.
