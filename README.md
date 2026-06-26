# Cravô

Cravô é um aplicativo de bolões esportivos para criar grupos, convidar participantes, registrar palpites em jogos, acompanhar pendências e visualizar rankings por bolão.

O projeto usa Next.js, TypeScript, Tailwind CSS, Supabase e integração server-side com TheSportsDB. A interface é responsiva, com suporte a mobile, modo escuro, edição rápida de palpites e compartilhamento de ranking.

## Rodando Localmente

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

## Scripts

```bash
npm run dev
npm run build
npm run lint
npm run typecheck
npm run test:e2e
```

## Variáveis

- `NEXT_PUBLIC_SUPABASE_URL`: URL pública do projeto Supabase.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: chave anon pública do Supabase.
- `SUPABASE_SERVICE_ROLE_KEY`: chave server-side para sincronização e rotas administrativas. Nunca exponha no cliente.
- `THESPORTSDB_API_KEY`: chave da TheSportsDB, usada apenas no servidor.
- `APP_TIMEZONE`: fuso padrão de exibição.
