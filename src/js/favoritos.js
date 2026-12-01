import "./base.js";
// Página de favoritos: lista os pontos salvos, com filtro por material e botão de remover
(async function () {
  const EP = window.EP;
  await EP.pronto; // espera os pontos (API ou dados de exemplo)
  const grade = document.getElementById("grade");
  const caixaFiltros = document.getElementById("filtros");
  const contagem = document.getElementById("contagem");
  let filtro = "todos";

  function desenhar() {
    const ids = EP.favoritos();
    const salvos = EP.ordenados().filter((p) => ids.includes(p.id));
    contagem.textContent = salvos.length === 1 ? "1 ponto salvo" : salvos.length + " pontos salvos";

    // Só mostra filtros de materiais que existem nos pontos salvos
    const materiais = Object.keys(EP.MATERIAIS).filter((m) => salvos.some((p) => p.materiais.includes(m)));
    if (filtro !== "todos" && !materiais.includes(filtro)) filtro = "todos";
    caixaFiltros.innerHTML = salvos.length
      ? ["todos", ...materiais].map((chave) => `
          <button type="button" data-filtro="${chave}" aria-pressed="${chave === filtro}" class="shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
            chave === filtro ? "bg-eco-escuro text-white" : "bg-white text-tinta/80 hover:bg-eco-suave"}">${chave === "todos" ? "Todos" : EP.MATERIAIS[chave].nome}</button>`).join("")
      : "";
    caixaFiltros.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => { filtro = b.dataset.filtro; desenhar(); })
    );

    if (!salvos.length) {
      grade.innerHTML = `
        <div class="col-span-full mx-auto max-w-md rounded-3xl bg-white p-8 text-center shadow-cartao">
          <span class="mx-auto grid h-14 w-14 place-items-center rounded-full bg-eco-suave text-eco-escuro"><i data-lucide="heart" class="h-6 w-6"></i></span>
          <h2 class="mt-4 text-lg font-semibold">Você ainda não salvou nenhum ponto</h2>
          <p class="mt-2 text-sm text-tinta/60">Toque no coração de um ponto de coleta para guardá-lo aqui.</p>
          <a href="mapa.html" class="mt-5 inline-flex items-center gap-2 rounded-full bg-eco-escuro px-5 py-3 text-sm font-semibold text-white hover:bg-eco"><i data-lucide="map" class="h-4 w-4"></i>Explorar o mapa</a>
        </div>`;
      EP.icones();
      return;
    }

    const visiveis = salvos.filter((p) => filtro === "todos" || p.materiais.includes(filtro));
    grade.innerHTML = visiveis.map((p) => {
      const st = EP.status(p);
      return `
        <article class="flex flex-col overflow-hidden rounded-2xl bg-white shadow-cartao">
          <div class="relative">
            <img src="${p.foto}" alt="Foto do ${p.nome}" loading="lazy" width="1200" height="800" class="aspect-[16/9] w-full object-cover" />
            <span class="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold"><i data-lucide="navigation" class="h-3 w-3"></i>${EP.fmtDist(p.dist)}</span>
            <button type="button" data-remover="${p.id}" class="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold transition hover:bg-eco-suave"><i data-lucide="heart" class="h-3 w-3 fill-eco-escuro text-eco-escuro"></i>Remover</button>
          </div>
          <div class="flex flex-1 flex-col p-4">
            <h2 class="font-semibold"><a href="detalhes.html?id=${p.id}" class="hover:underline">${p.nome}</a></h2>
            <p class="mt-1 grid grid-cols-[auto_minmax(0,1fr)] gap-1.5 text-xs text-tinta/60"><i data-lucide="map-pin" class="mt-0.5 h-3.5 w-3.5"></i>${p.endereco} — ${p.bairro}, ${p.cidade}</p>
            <div class="mt-3 flex flex-wrap gap-1.5">${EP.chips(p.materiais, true)}</div>
            <div class="mt-auto flex items-center justify-between gap-3 pt-5">
              <span class="inline-flex items-center gap-1.5 text-xs font-medium ${st.aberto ? "text-eco" : "text-red-700"}"><i data-lucide="clock" class="h-3.5 w-3.5"></i>${st.texto}</span>
              <a href="mapa.html?id=${p.id}" class="inline-flex items-center gap-1.5 rounded-full bg-eco-escuro px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-eco"><i data-lucide="map" class="h-3.5 w-3.5"></i>Ver no mapa</a>
            </div>
          </div>
        </article>`;
    }).join("");

    grade.querySelectorAll("[data-remover]").forEach((b) =>
      b.addEventListener("click", () => { EP.alternarFavorito(b.dataset.remover); desenhar(); })
    );
    EP.icones();
  }

  desenhar();
})();
