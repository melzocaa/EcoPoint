// Página de perfil: dados da conta, preferências, favoritos e histórico de descartes.
// Com o backend configurado (API_URL), tudo vem da API e exige login.
// Sem backend, funciona em "modo local": os dados ficam só neste aparelho.
import "./base.js";
(async function () {
  const EP = window.EP;
  await EP.pronto; // espera os pontos (API ou dados de exemplo)
  if (!EP.sessao.exigir("perfil.html")) return;

  const remoto = EP.apiConfigurada;
  const el = (id) => document.getElementById(id);

  /* ---------- De onde vêm os dados ---------- */
  const K_PERFIL = "ecopoint:perfil-local";
  const K_HISTORICO = "ecopoint:historico-local";
  const lerLocal = (chave) => { try { return JSON.parse(localStorage.getItem(chave)); } catch (e) { return null; } };
  const gravarLocal = (chave, valor) => { try { localStorage.setItem(chave, JSON.stringify(valor)); } catch (e) {} };

  const fonte = remoto
    ? {
        perfil: () => EP.api.get("/api/perfil"),
        salvar: (dados) => EP.api.put("/api/perfil", dados),
        async historico() {
          const r = await EP.api.get("/api/historico");
          return Array.isArray(r) ? r : (r && r.historico) || [];
        },
        registrar: (dados) => EP.api.post("/api/historico", dados),
      }
    : {
        async perfil() {
          return { nome: "Visitante", email: "", notificacoes: true, localizacao: true, ...(lerLocal(K_PERFIL) || {}) };
        },
        async salvar(dados) {
          const novo = { ...(await this.perfil()), ...dados };
          gravarLocal(K_PERFIL, novo);
          return novo;
        },
        async historico() { return lerLocal(K_HISTORICO) || []; },
        async registrar(dados) {
          const item = { id: String(Date.now()), criadoEm: new Date().toISOString(), ...dados };
          gravarLocal(K_HISTORICO, [item, ...(lerLocal(K_HISTORICO) || [])]);
          return item;
        },
      };

  let perfil = { nome: "", email: "", notificacoes: true, localizacao: true, ...(remoto ? EP.sessao.usuario() || {} : {}) };
  let historico = [];
  let historicoCarregado = false;
  let falhaHistorico = false;

  function sessaoExpirou() {
    EP.sessao.sair();
    window.location.replace("login.html?voltar=perfil.html");
  }

  el("aviso-local").classList.toggle("hidden", remoto);
  if (!remoto) el("botao-sair").classList.add("hidden");

  /* ---------- Nome, e-mail e avatar ---------- */
  const nome = el("nome");
  const email = el("email");
  const campos = el("campos");
  const campoNome = el("campo-nome");
  const campoEmail = el("campo-email");
  const botaoEditar = el("botao-editar");
  let editando = false;
  let salvando = false;

  function desenharDados() {
    nome.textContent = perfil.nome || "Sem nome";
    email.textContent = perfil.email || (remoto ? "" : "Sem e-mail cadastrado");
    el("avatar").textContent = EP.iniciais(perfil.nome) || "?";
    nome.classList.toggle("hidden", editando);
    email.classList.toggle("hidden", editando);
    campos.classList.toggle("hidden", !editando);
    botaoEditar.disabled = salvando;
    botaoEditar.innerHTML = `<i data-lucide="${editando ? "check" : "pencil"}" class="h-4 w-4"></i>${
      salvando ? "Salvando..." : editando ? "Salvar perfil" : "Editar perfil"}`;

    const desde = el("desde");
    const data = perfil.criadoEm ? new Date(perfil.criadoEm) : null;
    const valida = data && !isNaN(data);
    desde.classList.toggle("hidden", !valida);
    desde.classList.toggle("inline-flex", !!valida);
    if (valida) desde.querySelector("span").textContent = "Membro desde " + new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(data);
    EP.icones();
  }

  el("form-perfil").addEventListener("submit", async (evento) => {
    evento.preventDefault();
    if (salvando) return;
    if (!editando) {
      editando = true;
      campoNome.value = perfil.nome || "";
      campoEmail.value = perfil.email || "";
      desenharDados();
      campoNome.focus();
      return;
    }
    const novoNome = campoNome.value.trim();
    const novoEmail = campoEmail.value.trim();
    if (!novoNome) return EP.aviso("Digite seu nome.");
    if (novoEmail && !/^\S+@\S+\.\S+$/.test(novoEmail)) return EP.aviso("Digite um e-mail válido.");
    if (remoto && !novoEmail) return EP.aviso("O e-mail é obrigatório.");

    salvando = true;
    desenharDados();
    try {
      const resposta = await fonte.salvar({ nome: novoNome, email: novoEmail });
      perfil = { ...perfil, ...(resposta && (resposta.usuario || resposta)), nome: novoNome, email: novoEmail };
      if (remoto) EP.sessao.atualizarUsuario({ nome: perfil.nome, email: perfil.email });
      editando = false;
      EP.aviso("Perfil atualizado");
    } catch (e) {
      if (e.status === 401) return sessaoExpirou();
      EP.aviso(EP.api.mensagem(e)); // continua editando para a pessoa corrigir
    } finally {
      salvando = false;
      desenharDados();
    }
  });

  /* ---------- Chaves liga/desliga ---------- */
  document.querySelectorAll('[role="switch"]').forEach((chave) => {
    const nomeChave = chave.dataset.chave;
    const pintar = () => {
      const ligado = !!perfil[nomeChave];
      chave.setAttribute("aria-checked", ligado);
      chave.classList.toggle("bg-eco-escuro", ligado);
      chave.classList.toggle("bg-tinta/20", !ligado);
      chave.firstElementChild.style.left = ligado ? "22px" : "2px";
    };
    chave.addEventListener("click", async () => {
      if (chave.disabled) return;
      const anterior = !!perfil[nomeChave];
      perfil[nomeChave] = !anterior;
      pintar();
      chave.disabled = true;
      try {
        await fonte.salvar({ [nomeChave]: !anterior });
        EP.definirPreferencia(nomeChave, !anterior);
        if (remoto) EP.sessao.atualizarUsuario({ [nomeChave]: !anterior });
      } catch (e) {
        if (e.status === 401) return sessaoExpirou();
        perfil[nomeChave] = anterior; // não salvou: volta ao que estava
        pintar();
        EP.aviso(EP.api.mensagem(e));
      } finally {
        chave.disabled = false;
      }
    });
    chave.pintar = pintar;
    pintar();
  });
  const repintarChaves = () => document.querySelectorAll('[role="switch"]').forEach((c) => c.pintar());

  el("botao-sair").addEventListener("click", () => {
    EP.sessao.sair();
    window.location.href = "index.html";
  });

  /* ---------- Favoritos (guardados neste aparelho) ---------- */
  const ids = EP.favoritos();
  const salvos = EP.ordenados().filter((p) => ids.includes(p.id));
  el("total-favoritos").textContent = salvos.length;
  el("favoritos").innerHTML = salvos.length
    ? salvos.slice(0, 3).map((p) => `
        <a href="detalhes.html?id=${encodeURIComponent(p.id)}" class="rounded-xl bg-bege p-4 transition hover:bg-eco-suave">
          <span class="flex items-start justify-between">
            <span class="grid h-9 w-9 place-items-center rounded-lg bg-eco-claro text-eco-escuro"><i data-lucide="${EP.MATERIAIS[p.materiais[0]].icone}" class="h-4 w-4"></i></span>
            <i data-lucide="bookmark" class="h-4 w-4 fill-eco-escuro text-eco-escuro"></i>
          </span>
          <span class="mt-3 block truncate text-sm font-semibold">${EP.escapar(p.nome)}</span>
          <span class="mt-0.5 block truncate text-[11px] text-tinta/60">${EP.escapar(p.endereco)} • ${EP.fmtDist(p.dist)}</span>
          <span class="mt-3 flex flex-wrap gap-1.5">${EP.chips(p.materiais.slice(0, 2))}</span>
        </a>`).join("")
    : `<p class="col-span-full rounded-xl bg-bege p-4 text-sm text-tinta/70">Você ainda não salvou nenhum ponto. <a href="mapa.html" class="font-semibold text-eco-escuro underline">Explorar o mapa</a></p>`;

  /* ---------- Histórico de descartes ---------- */
  const caixaHistorico = el("historico");
  const formatarQuando = (iso) => {
    const d = new Date(iso);
    return isNaN(d) ? "" : new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(d);
  };
  const formatarKg = (kg) => kg.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " kg";

  function desenharHistorico() {
    el("total-visitas").textContent = historicoCarregado && !falhaHistorico ? historico.length : "–";
    if (!historicoCarregado) {
      caixaHistorico.innerHTML = `<p class="rounded-xl bg-bege p-4 text-sm text-tinta/70">Carregando...</p>`;
      return;
    }
    if (!historico.length && falhaHistorico) {
      caixaHistorico.innerHTML = `<p class="rounded-xl bg-bege p-4 text-sm text-tinta/70">Não foi possível carregar seu histórico agora. Tente de novo mais tarde.</p>`;
      return;
    }
    if (!historico.length) {
      caixaHistorico.innerHTML = `<p class="rounded-xl bg-bege p-4 text-sm text-tinta/70">Você ainda não registrou nenhum descarte. Use o botão <strong>Registrar descarte</strong> depois de entregar seus recicláveis.</p>`;
      return;
    }
    caixaHistorico.innerHTML = historico.map((h) => {
      const p = EP.ponto(h.pontoId);
      const materiais = (h.materiais || []).filter((m) => EP.MATERIAIS[m]);
      const titulo = materiais.map((m) => EP.MATERIAIS[m].nome).join(", ") || "Descarte";
      const peso = typeof h.pesoKg === "number" && h.pesoKg > 0 ? " • " + formatarKg(h.pesoKg) : "";
      const icone = materiais.length ? EP.MATERIAIS[materiais[0]].icone : "recycle";
      const miolo = `
        <span class="grid h-10 w-10 place-items-center rounded-lg bg-eco-claro text-eco-escuro"><i data-lucide="${icone}" class="h-5 w-5"></i></span>
        <span class="min-w-0"><span class="block truncate text-sm font-semibold">${p ? EP.escapar(p.nome) : "Ponto removido"}</span><span class="block truncate text-xs text-tinta/60">${EP.escapar(titulo + peso)}</span></span>
        <span class="col-start-2 text-[11px] text-tinta/60 sm:col-start-3 sm:text-right"><span class="font-semibold text-tinta">${formatarQuando(h.criadoEm)}</span>${p ? `<span class="sm:block"> · ${EP.escapar(p.bairro)}</span>` : ""}</span>`;
      const classes = "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl bg-bege p-3 sm:grid-cols-[auto_minmax(0,1fr)_auto]";
      return p
        ? `<a href="detalhes.html?id=${encodeURIComponent(p.id)}" class="${classes} transition hover:bg-eco-suave">${miolo}</a>`
        : `<div class="${classes}">${miolo}</div>`;
    }).join("");
    EP.icones();
  }

  /* ---------- Registrar descarte ---------- */
  const formDescarte = el("form-descarte");
  const selectPonto = el("descarte-ponto");
  const caixaMateriais = el("descarte-materiais");
  const botaoRegistrar = el("botao-registrar");
  const escolhidos = new Set();
  let enviandoDescarte = false;

  function desenharMateriais() {
    const p = EP.ponto(selectPonto.value);
    const aceitos = p ? p.materiais : [];
    [...escolhidos].forEach((m) => { if (!aceitos.includes(m)) escolhidos.delete(m); });
    caixaMateriais.innerHTML = aceitos.map((m) => {
      const ativo = escolhidos.has(m);
      return `<button type="button" data-material="${m}" aria-pressed="${ativo}" class="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
        ativo ? "bg-eco-escuro text-white" : "bg-white text-tinta/80 hover:bg-eco-suave"}"><i data-lucide="${EP.MATERIAIS[m].icone}" class="h-3.5 w-3.5"></i>${EP.MATERIAIS[m].nome}</button>`;
    }).join("");
    EP.icones();
  }

  function abrirFormulario(abrir) {
    formDescarte.classList.toggle("hidden", !abrir);
    botaoRegistrar.setAttribute("aria-expanded", abrir);
    if (!abrir) return;
    selectPonto.innerHTML = EP.ordenados().map((p) =>
      `<option value="${EP.escapar(p.id)}">${EP.escapar(p.nome)} — ${EP.fmtDist(p.dist)}</option>`).join("");
    escolhidos.clear();
    el("descarte-peso").value = "";
    desenharMateriais();
    selectPonto.focus();
  }

  botaoRegistrar.addEventListener("click", () => abrirFormulario(formDescarte.classList.contains("hidden")));
  el("descarte-cancelar").addEventListener("click", () => abrirFormulario(false));
  selectPonto.addEventListener("change", desenharMateriais);
  caixaMateriais.addEventListener("click", (evento) => {
    const botao = evento.target.closest("[data-material]");
    if (!botao) return;
    const m = botao.dataset.material;
    if (escolhidos.has(m)) escolhidos.delete(m); else escolhidos.add(m);
    desenharMateriais();
  });

  formDescarte.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    if (enviandoDescarte) return;
    if (!selectPonto.value) return EP.aviso("Escolha o ponto de coleta.");
    if (!escolhidos.size) return EP.aviso("Escolha ao menos um material.");
    const peso = el("descarte-peso").value === "" ? null : Number(el("descarte-peso").value);
    if (peso !== null && (!isFinite(peso) || peso < 0 || peso > 500)) return EP.aviso("Digite um peso entre 0 e 500 kg.");

    const dados = { pontoId: selectPonto.value, materiais: [...escolhidos], pesoKg: peso };
    enviandoDescarte = true;
    el("descarte-salvar").disabled = true;
    try {
      const resposta = await fonte.registrar(dados);
      historico = [{ criadoEm: new Date().toISOString(), ...dados, ...(resposta && (resposta.descarte || resposta)) }, ...historico];
      desenharHistorico();
      abrirFormulario(false);
      EP.aviso("Descarte registrado");
    } catch (e) {
      if (e.status === 401) return sessaoExpirou();
      EP.aviso(EP.api.mensagem(e));
    } finally {
      enviandoDescarte = false;
      el("descarte-salvar").disabled = false;
    }
  });

  /* ---------- Carregar tudo ---------- */
  campoEmail.required = remoto;
  desenharDados();
  repintarChaves();
  desenharHistorico();

  try {
    const dados = await fonte.perfil();
    perfil = { ...perfil, ...(dados && (dados.usuario || dados)) };
    ["notificacoes", "localizacao"].forEach((c) => { if (typeof perfil[c] === "boolean") EP.definirPreferencia(c, perfil[c]); });
    if (remoto) EP.sessao.atualizarUsuario({ nome: perfil.nome, email: perfil.email });
    if (!editando) { desenharDados(); repintarChaves(); }
  } catch (e) {
    if (e.status === 401) return sessaoExpirou();
    EP.aviso("Não foi possível atualizar seus dados. Mostrando o que está guardado no aparelho.");
  }

  try {
    historico = await fonte.historico();
  } catch (e) {
    if (e.status === 401) return sessaoExpirou();
    historico = [];
    falhaHistorico = true;
  }
  historicoCarregado = true;
  desenharHistorico();
})();
