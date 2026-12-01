import "./base.js";
// Página de detalhes de um ponto de coleta (detalhes.html?id=...)
(async function () {
  const EP = window.EP;
  await EP.pronto; // espera os pontos (API ou dados de exemplo)
  const conteudo = document.getElementById("conteudo");
  const base = EP.ponto(EP.param("id"));

  if (!base) {
    conteudo.innerHTML = `
      <div class="mx-auto max-w-md rounded-2xl bg-white p-8 text-center shadow-cartao">
        <h1 class="text-xl font-semibold">Ponto não encontrado</h1>
        <p class="mt-2 text-sm text-tinta/60">Esse ponto de coleta não existe ou foi removido.</p>
        <a href="mapa.html" class="mt-5 inline-flex rounded-full bg-eco-escuro px-5 py-3 text-sm font-semibold text-white hover:bg-eco">Voltar ao mapa</a>
      </div>`;
    return;
  }

  const p = { ...base, dist: EP.distanciaM(base) };
  const st = EP.status(p);
  document.title = p.nome + " — EcoPoint";

  conteudo.innerHTML = `
    <div class="flex items-center justify-between gap-4">
      <a href="mapa.html?id=${p.id}" class="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold shadow-cartao transition hover:bg-eco-suave"><i data-lucide="arrow-left" class="h-4 w-4"></i>Voltar ao mapa</a>
      <p class="hidden text-xs text-tinta/60 sm:block">Mapa <span class="mx-1">›</span> <span class="font-semibold text-eco-escuro">${p.nome}</span></p>
    </div>

    <div class="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-start">
      <div class="space-y-5">
        <div class="relative overflow-hidden rounded-3xl shadow-suave">
          <img src="${p.foto}" alt="Foto do ${p.nome}" width="1200" height="800" fetchpriority="high" class="aspect-[4/3] w-full object-cover sm:aspect-[16/10]" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>
          <div class="absolute left-4 top-4 flex flex-wrap gap-2">
            <span class="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${st.aberto ? "bg-eco-claro text-eco-escuro" : "bg-white text-red-700"}"><span class="h-1.5 w-1.5 rounded-full bg-current"></span>${st.texto}</span>
            <span class="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-semibold"><i data-lucide="navigation" class="h-3 w-3"></i>${EP.fmtDist(p.dist)}</span>
          </div>
          <div class="absolute inset-x-5 bottom-5 text-white">
            <p class="text-[10px] font-semibold uppercase tracking-wide text-eco-claro">Ponto de coleta seletiva</p>
            <h1 class="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">${p.nome}</h1>
          </div>
        </div>

        <div class="rounded-2xl bg-white p-5 shadow-cartao lg:p-6">
          <div class="grid gap-5 sm:grid-cols-2">
            <div class="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
              <span class="grid h-10 w-10 place-items-center rounded-xl bg-eco-suave text-eco-escuro"><i data-lucide="map-pin" class="h-5 w-5"></i></span>
              <div>
                <p class="text-[10px] font-semibold uppercase tracking-wide text-tinta/60">Endereço</p>
                <p class="text-sm font-semibold">${p.endereco}</p>
                <p class="text-xs text-tinta/60">${p.bairro}, ${p.cidade}</p>
              </div>
            </div>
            <div class="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
              <span class="grid h-10 w-10 place-items-center rounded-xl bg-eco-suave text-eco-escuro"><i data-lucide="clock" class="h-5 w-5"></i></span>
              <div>
                <p class="text-[10px] font-semibold uppercase tracking-wide text-tinta/60">Horário de funcionamento</p>
                <p class="text-sm font-semibold">${p.horarioDias}</p>
                <p class="text-xs text-tinta/60">${p.horarioHoras}</p>
              </div>
            </div>
          </div>
          <hr class="my-5 border-eco-suave" />
          <h2 class="text-[10px] font-semibold uppercase tracking-wide text-tinta/60">Sobre este ponto</h2>
          <p class="mt-2 text-sm leading-relaxed text-tinta/80">${p.sobre}</p>
          <div class="mt-5 flex items-center justify-between gap-3">
            <h2 class="text-[10px] font-semibold uppercase tracking-wide text-tinta/60">Localização aproximada</h2>
            <p class="text-xs font-semibold text-eco">${EP.fmtDist(p.dist)} • ${EP.fmtCaminhada(p.dist)}</p>
          </div>
          <div class="mapa-caixa mt-3 h-52 overflow-hidden rounded-xl"><div id="mini-mapa" class="h-full w-full"></div></div>
        </div>
      </div>

      <div class="space-y-5">
        <div class="rounded-2xl bg-white p-5 shadow-cartao lg:p-6">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[10px] font-semibold uppercase tracking-wide text-eco">Triagem</p>
              <h2 class="mt-1 text-lg font-semibold tracking-tight">Materiais aceitos</h2>
            </div>
            <span class="shrink-0 rounded-full bg-eco-suave px-3 py-1 text-[11px] font-semibold text-eco-escuro">${p.materiais.length} ${p.materiais.length === 1 ? "categoria" : "categorias"}</span>
          </div>
          <p class="mt-3 text-xs leading-relaxed text-tinta/60">Certifique-se de que os itens estejam limpos e secos antes de realizar o descarte nas baias identificadas.</p>
          <div class="mt-4 grid grid-cols-2 gap-3">
            ${p.materiais.map((chave) => {
              const m = EP.MATERIAIS[chave];
              return `<a href="reciclagem.html?material=${chave}" class="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl bg-bege p-3 transition hover:bg-eco-suave">
                <span class="grid h-9 w-9 place-items-center rounded-lg bg-eco-claro text-eco-escuro"><i data-lucide="${m.icone}" class="h-4 w-4"></i></span>
                <span class="min-w-0"><span class="block truncate text-sm font-semibold">${m.nome}</span><span class="block truncate text-[11px] text-tinta/60">${m.curto}</span></span>
              </a>`;
            }).join("")}
          </div>
          <a href="${EP.rotaUrl(p)}" target="_blank" rel="noopener" class="mt-5 flex items-center justify-center gap-2 rounded-full bg-eco-escuro px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-eco"><i data-lucide="navigation" class="h-4 w-4"></i>Como chegar</a>
          <button id="botao-favorito" type="button" class="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-eco-claro px-5 py-3.5 text-sm font-semibold text-eco-escuro transition hover:bg-eco-suave"></button>
        </div>

        <div class="grid grid-cols-[auto_minmax(0,1fr)] gap-4 rounded-2xl bg-bege p-5">
          <span class="grid h-11 w-11 place-items-center rounded-xl bg-eco-suave text-eco-escuro"><i data-lucide="leaf" class="h-5 w-5"></i></span>
          <div>
            <h2 class="text-sm font-semibold">Impacto local</h2>
            <p class="mt-1 text-xs leading-relaxed text-tinta/70">Mais de <strong class="text-eco-escuro">${p.impacto}</strong> de resíduos reciclados neste ponto no último mês.</p>
          </div>
        </div>
      </div>
    </div>`;

  // Botão de favoritar
  const botao = document.getElementById("botao-favorito");
  function desenharBotao() {
    const fav = EP.ehFavorito(p.id);
    botao.setAttribute("aria-pressed", fav);
    botao.innerHTML = `<i data-lucide="heart" class="h-4 w-4 ${fav ? "fill-eco-escuro" : ""}"></i>${fav ? "Remover dos favoritos" : "Adicionar aos favoritos"}`;
    EP.icones();
  }
  botao.addEventListener("click", () => {
    EP.alternarFavorito(p.id);
    desenharBotao();
  });
  desenharBotao();

  // Mapa pequeno com o ponto
  const mini = L.map("mini-mapa", { zoomControl: false, scrollWheelZoom: false }).setView([p.lat, p.lng], 15);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(mini);
  EP.observarMapa(mini, document.getElementById("mini-mapa"), () => mini.setView([p.lat, p.lng], 15, { animate: false }));
  L.marker([p.lat, p.lng], {
    title: p.nome,
    icon: L.divIcon({ html: `<div class="ep-pino ativo">${EP.SVG_FOLHA}<span>${p.nome}</span></div>`, iconSize: [0, 0] }),
  }).addTo(mini);
})();
