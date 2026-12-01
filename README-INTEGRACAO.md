# EcoPoint — Frontend + Backend integrados

Este pacote reúne o aplicativo web/Android e a API Node.js + Supabase. O frontend usa a API para carregar pontos, autenticar usuários, editar perfil, registrar histórico e sincronizar favoritos por conta.

## Estrutura
- `src/`: frontend (Vite, HTML, CSS e JavaScript).
- `backend/`: API Express e integração Supabase.
- `backend/supabase/schema.sql`: tabelas, trigger e políticas RLS.
- `backend/supabase/seed-pontos.sql`: pontos demonstrativos.
- `android/`: projeto nativo Capacitor.

## 1. Configurar o Supabase (obrigatório)
1. Crie/abra seu projeto em https://supabase.com.
2. No SQL Editor, execute o arquivo inteiro `backend/supabase/schema.sql`.
3. Em seguida execute `backend/supabase/seed-pontos.sql` para cadastrar os pontos de demonstração.
4. Em Project Settings > API, copie Project URL, anon/public key e service_role key.
5. Em Authentication > Providers > Email, mantenha habilitado o acesso por e-mail/senha. Se a confirmação de e-mail estiver habilitada, o cadastro informa ao usuário que precisa confirmar o e-mail antes de entrar.

## 2. Rodar backend local
Abra um terminal na pasta `backend`:
```bash
npm install
```
Copie `backend/.env.example` para `backend/.env` e preencha as três variáveis com os dados do Supabase. **A service_role fica somente no backend e nunca deve ser colocada no frontend, GitHub ou APK.**

Depois rode:
```bash
npm run dev
```
Teste no navegador: `http://localhost:3000/api/health`. A resposta deve conter `status: \"ok\"` e `supabase: true`.

## 3. Rodar frontend local
Na raiz do projeto (mesma pasta deste README):
```bash
npm install
```
Copie `.env.example` para `.env` na raiz. Para rodar localmente, mantenha `VITE_API_URL=http://localhost:3000`. Em outro terminal, execute:
```bash
npm run dev
```
Abra o endereço indicado pelo Vite (normalmente `http://localhost:5173`). Não abra os HTML diretamente por `file://`.

## 4. Publicar a API na Vercel
1. Importe o repositório no Vercel.
2. Configure **Root Directory** como `backend`.
3. Cadastre `SUPABASE_URL`, `SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY` em Environment Variables.
4. Faça o deploy e teste `https://SEU-BACKEND.vercel.app/api/health`.
5. Na raiz do frontend, altere `.env` para `VITE_API_URL=https://SEU-BACKEND.vercel.app` (sem barra final).
6. Gere novo build e publique o frontend. No painel Vercel, configure também a variável `VITE_API_URL` para o projeto do frontend.

## 5. Gerar/atualizar Android
Para o APK se comunicar com o backend, `VITE_API_URL` precisa apontar para a URL HTTPS publicada da API (não use localhost no celular). Depois execute na raiz:
```bash
npm run sync
```
Abra o Android Studio ou gere o APK pelo workflow existente.

## Funcionalidades integradas
- Cadastro e login por e-mail/senha via API + Supabase Auth.
- Perfil e preferências persistidos no Supabase.
- Favoritos associados ao usuário autenticado (tabela `pontos_favoritos`), com cache local para resposta rápida.
- Pontos e materiais carregados da API; cache de pontos e dados de demonstração como contingência.
- Histórico de descartes persistido por usuário.

## Importante
- Os pontos inseridos pelo seed são demonstrativos; confirme endereço, horário e materiais antes de uso público.
- O login e os dados persistentes só ficam realmente ativos depois de configurar Supabase e publicar/ligar a API. Este pacote não contém suas credenciais privadas.
- O login Google não está incluído na tela atual; o backend documenta configuração para futura integração, mas o fluxo implementado neste frontend é e-mail/senha.
