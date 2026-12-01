import "./base.js";
// Página inicial: busca, pontos mais próximos e atalhos do guia
(async function () {
  const EP = window.EP;
  await EP.pronto; // espera os pontos (API ou dados de exemplo)

  document.getElementById("total-pontos").textContent = EP.ECOPONTOS.length;

  document.getElementById("form-busca").addEventListener("submit", (evento) => {
    evento.preventDefault();
    const texto = document.getElementById("campo-busca").value.trim();
    window.location.href = "mapa.html" + (texto ? "?busca=" + encodeURIComponent(texto) : "");
  });

  const caixa = document.getElementById("proximos");
  function desenharProximos() {
    caixa.innerHTML = EP.ordenados().slice(0, 3).map((p) => `
      <article class="flex flex-col rounded-2xl bg-white p-5 shadow-cartao">
        <div class="flex items-start justify-between gap-3">
          <span class="grid h-11 w-11 place-items-center rounded-xl bg-eco-claro text-eco-escuro"><i data-lucide="${EP.MATERIAIS[p.materiais[0]].icone}" class="h-5 w-5"></i></span>
          <div class="flex items-center gap-2">
            <span class="rounded-full bg-bege px-3 py-1.5 text-xs font-semibold">${EP.fmtDist(p.dist)}</span>
            ${EP.botaoCoracao(p.id)}
          </div>
        </div>
        <h3 class="mt-4 font-semibold"><a href="detalhes.html?id=${p.id}" class="hover:underline">${p.nome}</a></h3>
        <p class="mt-1 flex items-center gap-1.5 text-xs text-tinta/60"><i data-lucide="map-pin" class="h-3.5 w-3.5 shrink-0"></i>${p.endereco}</p>
        <div class="mt-4 flex flex-wrap gap-1.5">${EP.chips(p.materiais.slice(0, 3))}</div>
      </article>`).join("");
    EP.icones();
    EP.ligarCoracoes(caixa, desenharProximos);
  }
  desenharProximos();
  // Se a permissão de localização já foi dada, recalcula os mais próximos a partir de onde a pessoa está
  EP.geo.atualizar({ silencioso: true }).then((local) => { if (local) desenharProximos(); });

  document.getElementById("materiais").innerHTML = Object.entries(EP.MATERIAIS).map(([chave, m]) => `
    <a href="reciclagem.html?material=${chave}" class="flex flex-col items-start gap-3 rounded-2xl bg-white p-4 shadow-cartao transition hover:-translate-y-0.5 hover:shadow-suave">
      <span class="grid h-10 w-10 place-items-center rounded-xl bg-eco-suave text-eco-escuro"><i data-lucide="${m.icone}" class="h-5 w-5"></i></span>
      <span class="text-sm font-semibold">${m.nome}</span>
    </a>`).join("");
  EP.icones();
})();
