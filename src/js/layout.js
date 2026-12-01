// Cabeçalho, rodapé e menu inferior (iguais em todas as páginas)
(function () {
  const EP = window.EP;
  const ativa = document.body.dataset.pagina;
  const titulo = document.body.dataset.titulo || "";

  const LINKS = [
    { id: "inicio", nome: "Início", url: "index.html", icone: "house" },
    { id: "mapa", nome: "Mapa", url: "mapa.html", icone: "map" },
    { id: "reciclagem", nome: "Reciclagem", url: "reciclagem.html", icone: "recycle" },
    { id: "favoritos", nome: "Favoritos", url: "favoritos.html", icone: "heart" },
    { id: "perfil", nome: "Perfil", url: "perfil.html", icone: "user" },
    { id: "sobre", nome: "Sobre", url: "sobre.html", icone: "info" },
  ];

  const logo =
    '<a href="index.html" class="flex shrink-0 items-center gap-2 font-semibold text-tinta">' +
    '<span class="grid h-7 w-7 place-items-center rounded-full bg-eco-suave text-eco-escuro [&>svg]:h-3.5 [&>svg]:w-3.5">' + EP.SVG_FOLHA + "</span>EcoPoint</a>";

  const navDesktop = LINKS.map((l) => {
    const estilo = l.id === ativa ? "bg-eco-escuro text-white" : "text-tinta/80 hover:bg-eco-suave";
    return '<a href="' + l.url + '"' + (l.id === ativa ? ' aria-current="page"' : "") +
      ' class="rounded-full px-4 py-1.5 text-sm font-medium transition ' + estilo + '">' + l.nome + "</a>";
  }).join("");

  const usuario = EP.sessao.logado() ? EP.sessao.usuario() : null;
  const iniciais = usuario && EP.iniciais(usuario.nome);
  const avatar = iniciais ? EP.escapar(iniciais) : '<i data-lucide="user" class="h-4 w-4"></i>';

  document.getElementById("cabecalho").innerHTML =
    '<header class="ep-area-topo sticky top-0 z-[1100] border-b border-eco-suave/60 bg-creme/95 backdrop-blur">' +
    '<div class="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 lg:h-16 lg:px-8">' +
    '<div class="flex min-w-0 items-center gap-2">' + logo +
    '<span class="truncate text-sm text-tinta/70 lg:hidden"><span class="mx-1 text-eco">›</span>' + titulo + "</span></div>" +
    '<nav aria-label="Principal" class="hidden items-center gap-1 lg:flex">' + navDesktop + "</nav>" +
    '<a href="perfil.html" aria-label="Abrir perfil" class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-eco-claro text-xs font-semibold text-eco-escuro ring-2 ring-eco-suave">' + avatar + "</a>" +
    "</div></header>";

  document.getElementById("rodape").innerHTML =
    '<footer class="border-t border-eco-suave/70 bg-bege pb-24 lg:pb-0">' +
    '<div class="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-tinta/60 sm:flex-row sm:items-center sm:justify-between lg:px-8">' +
    "<p>EcoPoint — Recicle hoje, preserve o amanhã.</p>" +
    '<p class="flex flex-wrap gap-x-4 gap-y-1"><a href="sobre.html" class="underline-offset-2 hover:underline">Sobre o projeto</a>' +
    "<span>© " + new Date().getFullYear() + " EcoPoint. Todos os direitos reservados.</span></p>" +
    "</div></footer>" +
    '<nav aria-label="Menu inferior" class="ep-area-base fixed inset-x-0 bottom-0 z-[1100] border-t border-eco-suave bg-white lg:hidden">' +
    '<div class="mx-auto grid max-w-md grid-cols-5">' +
    LINKS.slice(0, 5).map((l) => {
      const cor = l.id === ativa ? "text-eco-escuro font-semibold" : "text-tinta/60";
      return '<a href="' + l.url + '"' + (l.id === ativa ? ' aria-current="page"' : "") +
        ' class="flex flex-col items-center gap-1 py-2.5 text-[10px] ' + cor + '"><i data-lucide="' + l.icone + '" class="h-5 w-5"></i>' + l.nome + "</a>";
    }).join("") +
    "</div></nav>";

  EP.icones();
})();
