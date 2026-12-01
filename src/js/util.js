// Funções compartilhadas por todas as páginas
(function () {
  const EP = window.EP;

  /* ---------- Texto e endereço da página ---------- */
  EP.escapar = (texto) =>
    String(texto).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  EP.param = (nome) => new URLSearchParams(window.location.search).get(nome);
  EP.semAcento = (texto) => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  EP.icones = () => window.lucide && window.lucide.createIcons();
  EP.ponto = (id) => EP.ECOPONTOS.find((p) => p.id === id);

  /* ---------- Localização e distância ---------- */
  function lerLocal() {
    try {
      const salvo = JSON.parse(sessionStorage.getItem("ecopoint:local"));
      if (salvo && typeof salvo.lat === "number") return salvo;
    } catch (e) {}
    return { ...EP.LOCAL_PADRAO };
  }
  EP.local = lerLocal();
  EP.definirLocal = (lat, lng) => {
    EP.local = { lat, lng };
    try { sessionStorage.setItem("ecopoint:local", JSON.stringify(EP.local)); } catch (e) {}
  };

  EP.distanciaM = (p) => {
    const rad = (g) => (g * Math.PI) / 180;
    const dLat = rad(p.lat - EP.local.lat);
    const dLng = rad(p.lng - EP.local.lng);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(EP.local.lat)) * Math.cos(rad(p.lat)) * Math.sin(dLng / 2) ** 2;
    return 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };
  EP.fmtDist = (m) => (m < 1000 ? Math.round(m / 10) * 10 + " m" : (m / 1000).toFixed(1).replace(".", ",") + " km");
  EP.fmtCaminhada = (m) => {
    const min = Math.max(1, Math.round(m / 80));
    return min < 60 ? min + " min a pé" : Math.floor(min / 60) + " h " + (min % 60) + " min a pé";
  };
  // Pontos ordenados do mais perto para o mais longe
  EP.ordenados = () =>
    EP.ECOPONTOS.map((p) => ({ ...p, dist: EP.distanciaM(p) })).sort((a, b) => a.dist - b.dist);

  /* ---------- Aberto ou fechado ---------- */
  EP.status = (p) => {
    const agora = new Date();
    const hora = agora.getHours() + agora.getMinutes() / 60;
    const aberto = p.dias.includes(agora.getDay()) && hora >= p.abre && hora < p.fecha;
    const sempre = p.abre === 0 && p.fecha === 24;
    return { aberto, texto: aberto ? (sempre ? "Aberto 24 horas" : "Aberto agora") : "Fechado agora" };
  };

  // O Leaflet precisa saber quando a caixa do mapa muda de tamanho (o Tailwind aplica as alturas depois)
  EP.observarMapa = (mapa, elemento, aoAjustar) => {
    new ResizeObserver(() => {
      mapa.invalidateSize();
      if (aoAjustar) aoAjustar();
    }).observe(elemento);
  };

  EP.rotaUrl = (p) => "https://www.google.com/maps/dir/?api=1&destination=" + p.lat + "," + p.lng;

  /* ---------- Favoritos (guardados neste navegador) ---------- */
  const CHAVE = "ecopoint:favoritos";
  EP.favoritos = () => {
    try {
      const lista = JSON.parse(localStorage.getItem(CHAVE));
      return Array.isArray(lista) ? lista.filter((id) => EP.ponto(id)) : [];
    } catch (e) { return []; }
  };
  EP.ehFavorito = (id) => EP.favoritos().includes(id);
  EP.alternarFavorito = (id) => {
    const lista = EP.favoritos();
    const agora = !lista.includes(id);
    const nova = agora ? [...lista, id] : lista.filter((f) => f !== id);
    try { localStorage.setItem(CHAVE, JSON.stringify(nova)); } catch (e) {}
    EP.aviso(agora ? "Ponto salvo nos favoritos" : "Ponto removido dos favoritos");
    return agora;
  };

  /* ---------- Aviso rápido ---------- */
  let temporizador;
  EP.aviso = (mensagem) => {
    let el = document.getElementById("ep-aviso");
    if (!el) {
      el = document.createElement("div");
      el.id = "ep-aviso";
      el.setAttribute("role", "status");
      document.body.appendChild(el);
    }
    el.textContent = mensagem;
    el.classList.add("visivel");
    clearTimeout(temporizador);
    temporizador = setTimeout(() => el.classList.remove("visivel"), 2200);
  };

  /* ---------- Pedaços de tela reutilizados ---------- */
  EP.SVG_FOLHA =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>';

  EP.chip = (chave, comIcone) => {
    const m = EP.MATERIAIS[chave];
    return (
      '<span class="inline-flex items-center gap-1 rounded-full bg-eco-suave px-2.5 py-1 text-[11px] font-medium text-eco-escuro">' +
      (comIcone ? '<i data-lucide="' + m.icone + '" class="h-3 w-3"></i>' : "") + m.nome + "</span>"
    );
  };
  EP.chips = (lista, comIcone) => lista.map((c) => EP.chip(c, comIcone)).join("");

  EP.botaoCoracao = (id, classes) => {
    const fav = EP.ehFavorito(id);
    return (
      '<button type="button" data-favoritar="' + id + '" aria-pressed="' + fav + '" aria-label="' +
      (fav ? "Remover dos favoritos" : "Adicionar aos favoritos") + '" class="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-eco-suave bg-white text-eco-escuro transition hover:bg-eco-suave ' +
      (classes || "") + '"><i data-lucide="heart" class="h-4 w-4 ' + (fav ? "fill-eco-escuro" : "") + '"></i></button>'
    );
  };

  // Liga todos os botões de coração dentro de um elemento; chama aoMudar depois de salvar
  EP.ligarCoracoes = (raiz, aoMudar) => {
    raiz.querySelectorAll("[data-favoritar]").forEach((botao) => {
      botao.addEventListener("click", (evento) => {
        evento.preventDefault();
        evento.stopPropagation();
        EP.alternarFavorito(botao.dataset.favoritar);
        if (aoMudar) aoMudar();
      });
    });
  };
})();
