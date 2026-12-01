import "./base.js";
// Guia de reciclagem: cartões de categorias e explicação do material escolhido
(async function () {
  const EP = window.EP;
  await EP.pronto; // espera os pontos (API ou dados de exemplo)
  const categorias = document.getElementById("categorias");
  const detalhe = document.getElementById("detalhe");
  let atual = EP.MATERIAIS[EP.param("material")] ? EP.param("material") : "plastico";

  function lista(titulo, icone, itens, cor) {
    return `
      <div>
        <h3 class="text-[10px] font-semibold uppercase tracking-wide text-eco">${titulo}</h3>
        <ul class="mt-2 space-y-2">
          ${itens.map((t) => `<li class="grid grid-cols-[auto_minmax(0,1fr)] gap-2 text-sm text-tinta/80"><i data-lucide="${icone}" class="mt-0.5 h-4 w-4 ${cor}"></i>${t}</li>`).join("")}
        </ul>
      </div>`;
  }

  function desenhar() {
    categorias.innerHTML = Object.entries(EP.MATERIAIS).map(([chave, m]) => {
      const ativo = chave === atual;
      return `
        <button type="button" data-material="${chave}" aria-pressed="${ativo}" class="flex h-full flex-col rounded-2xl p-4 text-left shadow-cartao transition lg:p-5 ${
          ativo ? "bg-eco-escuro text-white" : "bg-white hover:-translate-y-0.5 hover:shadow-suave"}">
          <span class="flex items-start justify-between">
            <span class="grid h-10 w-10 place-items-center rounded-xl ${ativo ? "bg-white/15 text-white" : "bg-eco-claro text-eco-escuro"}"><i data-lucide="${m.icone}" class="h-5 w-5"></i></span>
            <i data-lucide="${ativo ? "check-circle-2" : "arrow-up-right"}" class="h-4 w-4"></i>
          </span>
          <span class="mt-4 block text-sm font-semibold lg:text-base">${m.nome}</span>
          <span class="mt-1 block text-xs leading-snug ${ativo ? "text-white/75" : "text-tinta/60"}">${m.resumo}</span>
        </button>`;
    }).join("");

    const m = EP.MATERIAIS[atual];
    const pontos = EP.ECOPONTOS.filter((p) => p.materiais.includes(atual)).length;
    detalhe.innerHTML = `
      <div class="relative hidden lg:block">
        <img src="img/hero.jpg" alt="" loading="lazy" width="1200" height="800" class="absolute inset-0 h-full w-full object-cover" />
        <span class="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-[11px] font-semibold">Categoria selecionada</span>
      </div>
      <div class="p-5 lg:p-8">
        <div class="flex flex-wrap items-center gap-3">
          <span class="grid h-11 w-11 place-items-center rounded-xl bg-eco-claro text-eco-escuro"><i data-lucide="${m.icone}" class="h-5 w-5"></i></span>
          <div class="min-w-0 flex-1">
            <p class="text-[10px] font-semibold uppercase tracking-wide text-eco lg:hidden">Material selecionado</p>
            <h2 class="text-2xl font-semibold tracking-tight">${m.nome}</h2>
          </div>
          <span class="rounded-full bg-bege px-3 py-1 text-[11px] font-semibold">Coleta seletiva</span>
        </div>
        <p class="mt-4 text-sm leading-relaxed text-tinta/80">${m.descricao}</p>

        <h3 class="mt-6 text-[10px] font-semibold uppercase tracking-wide text-eco">Exemplos de itens recicláveis</h3>
        <div class="mt-2 flex flex-wrap gap-2">
          ${m.exemplos.map((e) => `<span class="rounded-full bg-eco-suave px-3 py-1 text-xs font-medium text-eco-escuro">${e}</span>`).join("")}
        </div>

        <div class="mt-6 grid gap-6 sm:grid-cols-2">
          ${lista("Como preparar", "check", m.preparo, "text-eco")}
          ${lista("Não descarte aqui", "x", m.evitar, "text-red-700")}
        </div>

        <a href="mapa.html?material=${atual}" class="mt-7 inline-flex items-center justify-center gap-2 rounded-full bg-eco-escuro px-5 py-3 text-sm font-semibold text-white transition hover:bg-eco">
          <i data-lucide="map" class="h-4 w-4"></i>Ver ${pontos} ${pontos === 1 ? "ponto que aceita" : "pontos que aceitam"} ${m.nome.toLowerCase()}
        </a>
      </div>`;

    categorias.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => {
        atual = b.dataset.material;
        desenhar();
        detalhe.scrollIntoView({ behavior: "smooth", block: "nearest" });
      })
    );
    EP.icones();
  }

  desenhar();
})();
