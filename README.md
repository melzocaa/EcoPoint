# 🌱 EcoPoint

O **EcoPoint** é um projeto desenvolvido com o objetivo de facilitar o descarte correto de materiais recicláveis, ajudando as pessoas a encontrarem pontos de coleta próximos e contribuindo para a preservação do meio ambiente.

## 🎯 Objetivo

Muitas pessoas não sabem onde encontrar locais adequados para descartar materiais recicláveis, como plástico, vidro, papel, metal, eletrônicos e pilhas. Por isso, o EcoPoint busca oferecer uma solução prática e acessível para incentivar a reciclagem e reduzir o descarte incorreto de resíduos.

## 💡 Solução

A plataforma apresenta um mapa interativo com pontos de coleta, permitindo que os usuários encontrem locais adequados para descartar diferentes tipos de materiais.

## ✨ Funcionalidades

- Mapa interativo com pontos de coleta.
- Localização de ecopontos.
- Identificação dos tipos de materiais aceitos.
- Interface simples e intuitiva.
- Acesso por computadores e dispositivos móveis.

## 🎨 Protótipo no Figma

Confira o protótipo do projeto:

[**Acessar protótipo EcoPoint no Figma**](https://www.figma.com/design/VLeVbAMkfQrKWIdcU8G0ms/EcoPoint?node-id=0-1&t=JKEDMzllmx7JhgtM-0)

## 🌎 Impacto ambiental

O EcoPoint pretende incentivar hábitos sustentáveis, facilitar a reciclagem e contribuir para a diminuição do descarte inadequado de resíduos.

---

**EcoPoint — Pequenas atitudes, grandes mudanças! 🌿**

---

## 📱 Rodando o projeto

Estrutura: o código-fonte fica em `src/` (HTML, JS, CSS) e `public/img/` (imagens). O **Vite** empacota
tudo (Tailwind, Leaflet, Lucide e a fonte) na pasta `dist/`, e o **Capacitor** copia `dist/` para o app Android em `android/`.

```bash
npm install
npm run dev          # site no navegador (http://localhost:5173), atualiza sozinho
npm run build        # gera a pasta dist/
npm run sync         # build + copia para o Android
npm run android      # build + copia + abre o Android Studio
```

> O Capacitor só enxerga o que está em `dist/`. **Antes de `npx cap sync`, sempre rode `npm run build`**
> (inclusive no arquivo `.yml` do GitHub Actions), senão o APK sai com o site antigo ou vazio.

Requisitos: Node 22.12+ (Android Studio/JDK 21 só se for gerar o APK na sua máquina).

## 🖥️📱 Responsivo

O layout usa Tailwind mobile-first: no celular aparece o menu inferior e as telas em coluna única;
a partir de `lg` (1024px) vira menu no topo e o mapa/lista ficam lado a lado. Cabeçalho e menu inferior
respeitam as áreas seguras do Android (`viewport-fit=cover` + `env(safe-area-inset-*)`).

## 📍 Geolocalização

`src/js/geolocalizacao.js` usa o plugin `@capacitor/geolocation` quando roda no app e o
`navigator.geolocation` quando roda no navegador. As permissões (`ACCESS_FINE_LOCATION` e
`ACCESS_COARSE_LOCATION`) já estão no `AndroidManifest.xml`.

## 🔌 Conexão com o backend (Supabase + Vercel)

O front só conversa com a API hospedada no Vercel (nada de Supabase, chaves ou `.env` aqui).
Para conectar, edite **uma linha** em `src/js/api.js`:

```js
const API_URL = "https://SEU-BACKEND.vercel.app";
```

Enquanto esse link não for trocado, o app usa os dados de exemplo de `src/js/dados.js`.
Se a API estiver fora do ar, ele usa a última resposta guardada (cache) ou os dados de exemplo.

**Contrato esperado — `GET {API_URL}/api/pontos`** devolve uma lista (ou `{ "pontos": [...] }`)
com o mesmo formato de `src/js/dados.js`:

```json
{
  "id": "vila-mariana", "nome": "Ecoponto Vila Mariana",
  "endereco": "Rua Domingos de Morais, 1840", "bairro": "Vila Mariana", "cidade": "São Paulo – SP",
  "lat": -23.5895, "lng": -46.6345,
  "dias": [1,2,3,4,5,6], "abre": 8, "fecha": 18,
  "horarioDias": "Segunda a Sábado", "horarioCurto": "Seg a Sáb", "horarioHoras": "08:00 – 18:00",
  "materiais": ["plastico","papel","vidro","metal","eletronicos","pilhas"],
  "foto": "https://.../ponto-1.jpg", "sobre": "...", "impacto": "1,2 tonelada"
}
```

`materiais` aceita: `plastico`, `papel`, `vidro`, `metal`, `eletronicos`, `pilhas`.

**CORS no backend:** o app Android abre as páginas com origem `https://localhost`, então a API
precisa liberar essa origem (e `http://localhost` / `capacitor://localhost`, se for testar no iOS ou no navegador local)
e também o cabeçalho `Authorization` e os métodos `GET, POST, PUT, OPTIONS`.


## 👤 Perfil e conta

Com o `API_URL` configurado, o perfil exige login (`login.html`). O front só guarda o **token** que o backend devolve
(o e-mail e a senha vão direto para a API, que usa o Supabase Auth). Sem `API_URL`, o perfil funciona em *modo local*
(dados só neste aparelho), para dar para testar a interface.

Rotas que o backend precisa ter (JSON; erros no formato `{ "erro": "mensagem para o usuário" }`;
rotas com 🔒 recebem `Authorization: Bearer <token>`; token inválido/expirado = status `401`):

| Rota | Corpo | Resposta |
|---|---|---|
| `POST /api/auth/cadastro` | `{ nome, email, senha }` (senha ≥ 8) | `{ token, usuario }` — ou `{ mensagem }` se precisar confirmar o e-mail |
| `POST /api/auth/login` | `{ email, senha }` | `{ token, usuario }` |
| 🔒 `GET /api/perfil` | — | `{ nome, email, notificacoes, localizacao, criadoEm }` |
| 🔒 `PUT /api/perfil` | `{ nome?, email?, notificacoes?, localizacao? }` | o perfil atualizado |
| 🔒 `GET /api/historico` | — | `[ { id, pontoId, materiais: [...], pesoKg, criadoEm } ]` (mais recente primeiro) |
| 🔒 `POST /api/historico` | `{ pontoId, materiais: [...], pesoKg }` | o descarte criado |

`usuario` = `{ nome, email, notificacoes, localizacao }`. `pontoId` é o `id` de um ponto de `/api/pontos`.

O que o perfil faz hoje: editar nome e e-mail, ligar/desligar **Localização** (quando desligada, o app não usa o GPS
automaticamente), registrar descartes e listar o histórico. **Notificações** só guarda a preferência (ainda não há envio de push).
Os favoritos continuam guardados no aparelho.
