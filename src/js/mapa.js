import "./base.js";
// Página do mapa: busca, filtros por material, marcadores e lista de pontos
(async function () {
  const EP = window.EP;
  await EP.pronto; // espera os pontos (API ou dados de exemplo)

  const estado = {
    busca: EP.param("busca") || "",
    filtros: new Set(EP.MATERIAIS[EP.param("material")] ? [EP.param("material")] : []),
    selecionado: EP.ponto(EP.param("id")) ? EP.param("id") : null,
  };

  const campo = document.getElementById("campo-busca");
  const caixaFiltros = document.getElementById("filtros");
  const lista = document.getElementById("lista");
  const contagem = document.getElementById("contagem");
  campo.value = estado.busca;

  /* ---------- Mapa ---------- */
  const mapa = L.map("mapa", { zoomControl: false }).setView([EP.local.lat, EP.local.lng], 13);
  L.control.zoom({ position: "bottomright" }).addTo(mapa);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(mapa);

  const camadaPinos = L.layerGroup().addTo(mapa);
  const marcadorVoce = L.marker([EP.local.lat, EP.local.lng], {
    icon: L.divIcon({ html: '<div class="ep-voce"></div>', iconSize: [0, 0] }),
    interactive: false,
    keyboard: false,
  }).addTo(mapa);

  /* ---------- Regras de busca e filtro ---------- */
  function visiveis() {
    const termo = EP.semAcento(estado.busca.trim());
    return EP.ordenados().filter((p) => {
      const texto = EP.semAcento([p.nome, p.endereco, p.bairro, p.cidade].join(" "));
      const bateBusca = !termo || texto.includes(termo);
      const bateFiltro = [...estado.filtros].every((m) => p.materiais.includes(m));
      return bateBusca && bateFiltro;
    });
  }

  /* ---------- Desenho ---------- */
  function desenharFiltros() {
    caixaFiltros.innerHTML = Object.entries(EP.MATERIAIS).map(([chave, m]) => {
      const ativo = estado.filtros.has(chave);
      return `<button type="button" data-material="${chave}" aria-pressed="${ativo}" class="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
        ativo ? "bg-eco-claro text-eco-escuro" : "bg-bege text-tinta/80 hover:bg-eco-suave"}">
        <i data-lucide="${ativo ? "check-circle-2" : m.icone}" class="h-3.5 w-3.5"></i>${m.nome}</button>`;
    }).join("");
    caixaFiltros.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => {
        const chave = b.dataset.material;
        if (estado.filtros.has(chave)) estado.filtros.delete(chave);
        else estado.filtros.add(chave);
        desenhar();
      })
    );
  }

  function cartao(p) {
    const aberto = p.id === estado.selecionado;
    const st = EP.status(p);
    return `
      <article data-ponto="${p.id}" tabindex="0" role="button" aria-expanded="${aberto}" class="cursor-pointer rounded-2xl p-4 transition ${
        aberto ? "bg-white shadow-suave ring-1 ring-eco-claro" : "bg-bege hover:bg-white"}">
        <div class="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3">
          <span class="grid h-10 w-10 place-items-center rounded-xl ${aberto ? "bg-eco-escuro text-white" : "bg-eco-claro text-eco-escuro"}"><i data-lucide="${EP.MATERIAIS[p.materiais[0]].icone}" class="h-5 w-5"></i></span>
          <div class="min-w-0">
            <h2 class="truncate text-sm font-semibold">${p.nome}</h2>
            <p class="truncate text-xs text-tinta/60">${p.endereco}</p>
          </div>
          <span class="rounded-full px-2.5 py-1 text-[11px] font-semibold ${aberto ? "bg-eco-claro text-eco-escuro" : "bg-white"}">${EP.fmtDist(p.dist)}</span>
        </div>
        <p class="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-tinta/70">
          <i data-lucide="clock" class="h-3.5 w-3.5"></i>${p.horarioCurto} • ${p.horarioHoras}
          <span class="font-semibold ${st.aberto ? "text-eco" : "text-red-700"}">${st.texto}</span>
        </p>
        <div class="mt-3 flex flex-wrap gap-1.5">${EP.chips(p.materiais, aberto)}</div>
        ${aberto ? `
        <div class="mt-4 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-2">
          <a href="detalhes.html?id=${p.id}" class="inline-flex items-center justify-center rounded-full bg-bege px-3 py-2.5 text-xs font-semibold transition hover:bg-eco-suave">Ver detalhes</a>
          <a href="${EP.rotaUrl(p)}" target="_blank" rel="noopener" class="inline-flex items-center justify-center gap-1.5 rounded-full bg-eco-escuro px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-eco"><i data-lucide="navigation" class="h-3.5 w-3.5"></i>Como chegar</a>
          ${EP.botaoCoracao(p.id)}
        </div>` : ""}
      </article>`;
  }

  function desenharLista(pontos) {
    contagem.textContent = pontos.length === 1 ? "1 ponto" : pontos.length + " pontos";
    if (!pontos.length) {
      lista.innerHTML = `
        <div class="rounded-2xl bg-bege p-6 text-center">
          <p class="text-sm font-semibold">Nenhum ponto encontrado</p>
          <p class="mt-1 text-xs text-tinta/60">Tente outro endereço ou tire algum filtro de material.</p>
          <button id="limpar" type="button" class="mt-4 rounded-full bg-eco-escuro px-4 py-2 text-xs font-semibold text-white hover:bg-eco">Limpar busca e filtros</button>
        </div>`;
      document.getElementById("limpar").addEventListener("click", () => {
        estado.busca = "";
        estado.filtros.clear();
        campo.value = "";
        desenhar();
      });
      return;
    }
    lista.innerHTML = pontos.map(cartao).join("");
    lista.querySelectorAll("[data-ponto]").forEach((el) => {
      const abrir = () => selecionar(el.dataset.ponto, true);
      el.addEventListener("click", (e) => { if (!e.target.closest("a, button")) abrir(); });
      el.addEventListener("keydown", (e) => {
        if ((e.key === "Enter" || e.key === " ") && e.target === el) { e.preventDefault(); abrir(); }
      });
    });
    EP.ligarCoracoes(lista, desenhar);
  }

  function desenharPinos(pontos) {
    camadaPinos.clearLayers();
    pontos.forEach((p) => {
      const ativo = p.id === estado.selecionado;
      const marcador = L.marker([p.lat, p.lng], {
        title: p.nome,
        alt: p.nome,
        zIndexOffset: ativo ? 1000 : 0,
        icon: L.divIcon({ html: `<div class="ep-pino ${ativo ? "ativo" : ""}">${EP.SVG_FOLHA}<span>${p.nome}</span></div>`, iconSize: [0, 0] }),
      });
      marcador.on("click", () => selecionar(p.id, false));
      marcador.addTo(camadaPinos);
    });
  }

  function desenhar() {
    const pontos = visiveis();
    if (estado.selecionado && !pontos.some((p) => p.id === estado.selecionado)) estado.selecionado = null;
    desenharFiltros();
    desenharLista(pontos);
    desenharPinos(pontos);
    EP.icones();
  }

  function selecionar(id, veioDaLista) {
    estado.selecionado = estado.selecionado === id && veioDaLista ? null : id;
    mexeu = true;
    desenhar();
    if (!estado.selecionado) return;
    const p = EP.ponto(id);
    mapa.flyTo([p.lat, p.lng], Math.max(mapa.getZoom(), 14), { duration: 0.6 });
    const el = lista.querySelector('[data-ponto="' + id + '"]');
    if (el && !veioDaLista) el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  /* ---------- Eventos ---------- */
  campo.addEventListener("input", () => {
    estado.busca = campo.value;
    desenhar();
  });

  // Botão "minha localização": GPS do aparelho (plugin do Capacitor no app, navegador no site)
  const botaoLocal = document.getElementById("botao-local");
  let buscandoLocal = false;
  botaoLocal.addEventListener("click", async () => {
    if (buscandoLocal) return;
    buscandoLocal = true;
    EP.aviso("Buscando sua localização...");
    try {
      await EP.geo.atualizar();
      marcadorVoce.setLatLng([EP.local.lat, EP.local.lng]);
      mexeu = true;
      mapa.flyTo([EP.local.lat, EP.local.lng], 14);
      desenhar();
      EP.aviso("Distâncias atualizadas a partir de onde você está");
    } catch (e) {
      EP.aviso(EP.geo.mensagemErro(e.motivo));
    } finally {
      buscandoLocal = false;
    }
  });

  // Enquadramento inicial: refeito quando a caixa muda de tamanho, até a pessoa mexer no mapa
  let mexeu = false;
  function enquadrar() {
    if (mexeu) return;
    if (estado.selecionado) {
      const p = EP.ponto(estado.selecionado);
      mapa.setView([p.lat, p.lng], 14, { animate: false });
      return;
    }
    const pontos = visiveis();
    if (pontos.length)
      mapa.fitBounds(L.latLngBounds(pontos.map((p) => [p.lat, p.lng])).extend([EP.local.lat, EP.local.lng]), { padding: [40, 40], animate: false });
  }
  mapa.on("dragstart zoomstart", () => { mexeu = true; });

  desenhar();
  EP.observarMapa(mapa, document.getElementById("mapa"), enquadrar);

  // Se a permissão de localização já foi dada, atualiza sozinho (sem abrir pedido nem mostrar erro)
  EP.geo.atualizar({ silencioso: true }).then((local) => {
    if (!local) return;
    marcadorVoce.setLatLng([local.lat, local.lng]);
    desenhar();
    enquadrar();
  });
})();
