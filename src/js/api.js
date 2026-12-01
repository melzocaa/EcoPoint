// Conexão com o backend (Supabase + Vercel).
// O front NÃO fala direto com o Supabase: ele só chama a API hospedada no Vercel.
window.EP = window.EP || {};

/* ============================================================
   COLOQUE AQUI O LINK DO BACKEND (sem barra no final)
   Exemplo: "https://ecopoint-api.vercel.app"
   ============================================================ */
const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").trim();

(function () {
  const EP = window.EP;
  const TEMPO_LIMITE_MS = 6000;
  const CHAVE_CACHE = "ecopoint:cache-pontos";

  // Enquanto o link acima não for trocado, o app usa só os dados de exemplo (js/dados.js)
  EP.apiConfigurada = /^https?:\/\//.test(API_URL) && !API_URL.includes("SEU-BACKEND") && !API_URL.includes("localhost") ? true : /^https?:\/\//.test(API_URL) && API_URL.includes("localhost");
  EP.API_URL = API_URL.replace(/\/+$/, "");

  /* ---------- Chamada genérica ---------- */
  // opcoes.publica = true: não envia o token (rotas abertas, como a lista de pontos)
  async function chamar(metodo, caminho, corpo, opcoes) {
    if (!EP.apiConfigurada) throw erro("API_URL não configurada", { rede: true });
    const controle = new AbortController();
    const relogio = setTimeout(() => controle.abort(), TEMPO_LIMITE_MS);
    const token = !(opcoes && opcoes.publica) && EP.sessao && EP.sessao.token();
    const cabecalhos = { Accept: "application/json" };
    if (corpo) cabecalhos["Content-Type"] = "application/json";
    if (token) cabecalhos.Authorization = "Bearer " + token;
    let resposta;
    try {
      resposta = await fetch(EP.API_URL + caminho, {
        method: metodo,
        headers: cabecalhos,
        body: corpo ? JSON.stringify(corpo) : undefined,
        signal: controle.signal,
      });
    } catch (e) {
      throw erro(e.name === "AbortError" ? "O servidor demorou para responder." : "Sem conexão com o servidor.", { rede: true });
    } finally {
      clearTimeout(relogio);
    }
    if (!resposta.ok) {
      let texto = "";
      try { const d = await resposta.json(); texto = d.erro || d.mensagem || d.message || ""; } catch (e) {}
      throw erro(texto || "Erro " + resposta.status + " em " + caminho, { status: resposta.status });
    }
    if (resposta.status === 204) return null;
    try { return await resposta.json(); } catch (e) { return null; }
  }

  function erro(mensagem, extra) {
    return Object.assign(new Error(mensagem), extra);
  }

  EP.api = {
    get: (caminho, opcoes) => chamar("GET", caminho, null, opcoes),
    post: (caminho, corpo, opcoes) => chamar("POST", caminho, corpo || {}, opcoes),
    put: (caminho, corpo, opcoes) => chamar("PUT", caminho, corpo || {}, opcoes),
    delete: (caminho, opcoes) => chamar("DELETE", caminho, null, opcoes),
    // Texto pronto para mostrar ao usuário
    mensagem: (e) => (e && e.message) || "Algo deu errado. Tente de novo.",
  };

  /* ---------- Pontos de coleta ----------
     GET {API_URL}/api/pontos  ->  [ { id, nome, endereco, bairro, cidade, lat, lng,
       dias, abre, fecha, horarioDias, horarioCurto, horarioHoras, materiais, foto, sobre, impacto } ]
     (mesmo formato de js/dados.js) */
  const valido = (p) =>
    p && typeof p.id === "string" && typeof p.nome === "string" &&
    typeof p.lat === "number" && typeof p.lng === "number" &&
    Array.isArray(p.materiais) && p.materiais.every((m) => EP.MATERIAIS[m]) &&
    Array.isArray(p.dias) && typeof p.abre === "number" && typeof p.fecha === "number";

  function lerCache() {
    try {
      const lista = JSON.parse(localStorage.getItem(CHAVE_CACHE));
      return Array.isArray(lista) && lista.length ? lista.filter(valido) : null;
    } catch (e) { return null; }
  }

  async function carregarPontos() {
    const exemplo = EP.ECOPONTOS; // dados.js: usado se a API falhar e não houver cache
    if (!EP.apiConfigurada) { EP.fonteDados = "exemplo"; return; }
    try {
      const resposta = await EP.api.get("/api/pontos", { publica: true });
      const lista = (Array.isArray(resposta) ? resposta : resposta && resposta.pontos || []).filter(valido);
      if (!lista.length) throw new Error("API sem pontos válidos");
      EP.ECOPONTOS = lista;
      EP.fonteDados = "api";
      try { localStorage.setItem(CHAVE_CACHE, JSON.stringify(lista)); } catch (e) {}
    } catch (erro) {
      console.warn("[EcoPoint] Não foi possível carregar da API:", erro.message);
      const cache = lerCache();
      EP.ECOPONTOS = cache || exemplo;
      EP.fonteDados = cache ? "cache" : "exemplo";
    }
  }

  // Todas as páginas esperam isso antes de desenhar: await EP.pronto
  EP.pronto = carregarPontos();
})();
