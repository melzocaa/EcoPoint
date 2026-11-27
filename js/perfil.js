// Página de perfil: dados de exemplo, edição do nome/e-mail, chaves de configuração e resumo
(function () {
  const EP = window.EP;
  const CHAVE = "ecopoint:perfil";

  // Histórico de exemplo (demonstração)
  const HISTORICO = [
    { id: "vila-mariana", quando: "Ontem, 16:40", texto: "Entrega de 4,5 kg de Plástico e Vidro", icone: "check-circle-2" },
    { id: "pinheiros", quando: "12 Mai, 11:15", texto: "Descarte de Eletrônicos e Pilhas", icone: "monitor-smartphone" },
    { id: "perdizes", quando: "04 Mai, 09:30", texto: "Entrega de 6,0 kg de Papelão e Vidro", icone: "package" },
  ];

  let perfil = { nome: "Mariana Silva", email: "mariana.silva@email.com", notificacoes: true, localizacao: true };
  try { perfil = { ...perfil, ...JSON.parse(localStorage.getItem(CHAVE)) }; } catch (e) {}
  const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(perfil)); } catch (e) {} };

  /* ---------- Nome e e-mail ---------- */
  const nome = document.getElementById("nome");
  const email = document.getElementById("email");
  const campos = document.getElementById("campos");
  const campoNome = document.getElementById("campo-nome");
  const campoEmail = document.getElementById("campo-email");
  const botaoEditar = document.getElementById("botao-editar");
  let editando = false;

  function desenharDados() {
    nome.textContent = perfil.nome;
    email.textContent = perfil.email;
    nome.classList.toggle("hidden", editando);
    email.classList.toggle("hidden", editando);
    campos.classList.toggle("hidden", !editando);
    botaoEditar.innerHTML = `<i data-lucide="${editando ? "check" : "pencil"}" class="h-4 w-4"></i>${editando ? "Salvar perfil" : "Editar perfil"}`;
    EP.icones();
  }

  document.getElementById("form-perfil").addEventListener("submit", (evento) => {
    evento.preventDefault();
    if (!editando) {
      editando = true;
      campoNome.value = perfil.nome;
      campoEmail.value = perfil.email;
      desenharDados();
      campoNome.focus();
      return;
    }
    perfil.nome = campoNome.value.trim() || perfil.nome;
    perfil.email = campoEmail.value.trim() || perfil.email;
    salvar();
    editando = false;
    desenharDados();
    EP.aviso("Perfil atualizado");
  });

  /* ---------- Chaves liga/desliga ---------- */
  document.querySelectorAll('[role="switch"]').forEach((chave) => {
    const pintar = () => {
      const ligado = perfil[chave.dataset.chave];
      chave.setAttribute("aria-checked", ligado);
      chave.classList.toggle("bg-eco-escuro", ligado);
      chave.classList.toggle("bg-tinta/20", !ligado);
      chave.firstElementChild.style.left = ligado ? "22px" : "2px";
    };
    chave.addEventListener("click", () => {
      perfil[chave.dataset.chave] = !perfil[chave.dataset.chave];
      salvar();
      pintar();
    });
    pintar();
  });

  document.getElementById("botao-sair").addEventListener("click", () =>
    EP.aviso("Esta é uma conta de demonstração — não há sessão para encerrar.")
  );

  /* ---------- Resumo ---------- */
  const ids = EP.favoritos();
  const salvos = EP.ordenados().filter((p) => ids.includes(p.id));
  document.getElementById("total-favoritos").textContent = salvos.length;
  document.getElementById("total-visitas").textContent = HISTORICO.length;

  document.getElementById("favoritos").innerHTML = salvos.length
    ? salvos.slice(0, 3).map((p) => `
        <a href="detalhes.html?id=${p.id}" class="rounded-xl bg-bege p-4 transition hover:bg-eco-suave">
          <span class="flex items-start justify-between">
            <span class="grid h-9 w-9 place-items-center rounded-lg bg-eco-claro text-eco-escuro"><i data-lucide="${EP.MATERIAIS[p.materiais[0]].icone}" class="h-4 w-4"></i></span>
            <i data-lucide="bookmark" class="h-4 w-4 fill-eco-escuro text-eco-escuro"></i>
          </span>
          <span class="mt-3 block truncate text-sm font-semibold">${p.nome}</span>
          <span class="mt-0.5 block truncate text-[11px] text-tinta/60">${p.endereco} • ${EP.fmtDist(p.dist)}</span>
          <span class="mt-3 flex flex-wrap gap-1.5">${EP.chips(p.materiais.slice(0, 2))}</span>
        </a>`).join("")
    : `<p class="col-span-full rounded-xl bg-bege p-4 text-sm text-tinta/70">Você ainda não salvou nenhum ponto. <a href="mapa.html" class="font-semibold text-eco-escuro underline">Explorar o mapa</a></p>`;

  document.getElementById("historico").innerHTML = HISTORICO.map((h) => {
    const p = EP.ponto(h.id);
    return `
      <a href="detalhes.html?id=${p.id}" class="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl bg-bege p-3 transition hover:bg-eco-suave sm:grid-cols-[auto_minmax(0,1fr)_auto]">
        <span class="grid h-10 w-10 place-items-center rounded-lg bg-eco-claro text-eco-escuro"><i data-lucide="${h.icone}" class="h-5 w-5"></i></span>
        <span class="min-w-0"><span class="block truncate text-sm font-semibold">${p.nome}</span><span class="block truncate text-xs text-tinta/60">${h.texto}</span></span>
        <span class="col-start-2 text-[11px] text-tinta/60 sm:col-start-3 sm:text-right"><span class="font-semibold text-tinta">${h.quando}</span><span class="sm:block"> · ${p.bairro}</span></span>
      </a>`;
  }).join("");

  desenharDados();
})();
