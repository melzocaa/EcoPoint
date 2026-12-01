# Backend do EcoPoint

API Node.js + Express + Supabase. O login por e-mail/senha usa a API; o botão Google usa Supabase Auth diretamente no navegador e devolve o access token que a API já aceita.

## 1. Criar as tabelas no Supabase

1. Abra o painel do projeto Supabase.
2. Entre em **SQL Editor > New query**.
3. Copie e execute todo o arquivo `backend/supabase/schema.sql`.
4. Crie outra query, copie `backend/supabase/seed-pontos.sql` e execute para inserir os pontos demonstrativos.

Tabelas criadas:
- `perfis`: dados básicos de cada usuário, inclusive quem entra com Google.
- `materiais`: catálogo de materiais aceitos.
- `pontos_coleta`: cadastro dos ecopontos.
- `ponto_materiais`: relação dos materiais aceitos por cada ponto.
- `historico_descartes`: histórico individual de descartes.
- `pontos_favoritos`: pontos salvos por usuário.

O Supabase também possui `auth.users`, gerenciada automaticamente pelo serviço de autenticação. Um trigger cria o registro em `perfis` quando uma conta é criada por e-mail ou Google.

## 2. Ativar login com Google

### No Google Cloud
1. Acesse https://console.cloud.google.com/ e crie/selecione um projeto.
2. Configure a tela de consentimento OAuth.
3. Em **APIs e serviços > Credenciais > Criar credenciais > ID do cliente OAuth**, selecione **Aplicativo da Web**.
4. Em **URIs de redirecionamento autorizados**, adicione exatamente a URL de callback mostrada em Supabase > Authentication > Providers > Google. O formato costuma ser `https://SEU-PROJECT-REF.supabase.co/auth/v1/callback`.
5. Copie o Client ID e Client Secret.

### No Supabase
1. Abra **Authentication > Providers > Google** e habilite o provedor.
2. Cole o Client ID e Client Secret do Google e salve.
3. Em **Authentication > URL Configuration**, configure o Site URL com o endereço publicado do EcoPoint.
4. Em **Redirect URLs**, adicione também a URL exata da página de login, por exemplo `https://SEU-SITE/login.html` e, para desenvolvimento, `http://localhost:5500/login.html` (use a porta que seu servidor local realmente utiliza).

## 3. Configurar o frontend para Google

Abra `src/js/supabase.js` e substitua:
- `https://SEU-PROJETO.supabase.co` pela Project URL do Supabase.
- `SUA_CHAVE_ANON_PUBLIC` pela chave **anon/public** (ou publishable key) do Supabase.

Essa chave é pública e pode ficar no frontend, desde que as políticas RLS estejam ativas. **Nunca coloque a chave `service_role` no frontend.**

## 4. Configurar e iniciar o backend

Na pasta `backend`:

```bash
npm install
```

Copie `.env.example` para `.env` e preencha:
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (somente no backend)

Depois execute:

```bash
npm run dev
```

Teste `http://localhost:3000/` e `http://localhost:3000/api/health`.

## 5. Publicar na Vercel

1. Importe o repositório na Vercel e defina `backend` como Root Directory.
2. Cadastre as três variáveis do backend nas Environment Variables.
3. Publique e teste `https://SEU-BACKEND.vercel.app/api/health`.
4. Atualize `API_URL` em `src/js/api.js` com a URL real do backend.

## Endpoints existentes
- `GET /api/materiais` e `GET /api/materiais/:id` (catálogo)
- `GET /api/pontos`, `GET /api/pontos/:id` e `GET /api/pontos/:id/materiais`
- `GET /api/pontos?bairro=Pinheiros&material=plastico` (filtros opcionais)
- `GET /api/ponto-materiais?pontoId=vila-mariana` (relação ponto/material)
- `POST /api/auth/cadastro`
- `POST /api/auth/login`
- `GET /api/perfis` e `GET /api/perfil` (Bearer token; retorna somente o perfil do usuário logado)
- `PUT` ou `PATCH /api/perfis` (Bearer token; atualiza o próprio perfil)
- `GET /api/favoritos`, `POST /api/favoritos/:pontoId` e `DELETE /api/favoritos/:pontoId` (Bearer token)
- `GET /api/historico`, `POST /api/historico` e `DELETE /api/historico/:id` (Bearer token; somente dados do usuário logado)

As rotas de materiais, pontos de coleta e relações são somente leitura. Para criar ou alterar esses dados, use o painel/SQL do Supabase; o backend não oferece gravação pública dessas tabelas.

## Observações importantes
- Os pontos iniciais são dados demonstrativos do projeto; confirme os locais, horários e materiais aceitos antes de disponibilizar publicamente.
- O botão Google não funcionará até configurar o provedor Google no Supabase e preencher `src/js/supabase.js`.
- O login Google requer o site servido por HTTP/HTTPS; não abra o HTML diretamente como arquivo `file://`.
- Nunca publique `.env` nem compartilhe `SUPABASE_SERVICE_ROLE_KEY`.
