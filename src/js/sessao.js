// Sessão do usuário e preferências guardadas neste aparelho.
// O login em si (e-mail e senha) é feito pelo backend; aqui só guardamos o token que ele devolve.
(function () {
  const EP = window.EP;
  const K_TOKEN = "ecopoint:token";
  const K_USUARIO = "ecopoint:usuario";
  const K_PREFS = "ecopoint:prefs";

  const ler = (chave) => { try { return JSON.parse(localStorage.getItem(chave)); } catch (e) { return null; } };
  const gravar = (chave, valor) => { try { localStorage.setItem(chave, JSON.stringify(valor)); } catch (e) {} };

  EP.iniciais = (nome) => {
    const partes = String(nome || "").trim().split(/\s+/).filter(Boolean);
    if (!partes.length) return "";
    const primeira = partes[0][0];
    const ultima = partes.length > 1 ? partes[partes.length - 1][0] : "";
    return (primeira + ultima).toUpperCase();
  };

  EP.sessao = {
    token() { try { return localStorage.getItem(K_TOKEN) || null; } catch (e) { return null; } },
    usuario() { return ler(K_USUARIO); },
    logado() { return !!this.token(); },

    entrar(token, usuario) {
      try { localStorage.setItem(K_TOKEN, token); } catch (e) {}
      gravar(K_USUARIO, usuario || {});
      if (usuario) {
        ["notificacoes", "localizacao"].forEach((c) => {
          if (typeof usuario[c] === "boolean") EP.definirPreferencia(c, usuario[c]);
        });
      }
    },
    atualizarUsuario(parcial) {
      const novo = { ...(this.usuario() || {}), ...parcial };
      gravar(K_USUARIO, novo);
      return novo;
    },
    sair() {
      try { localStorage.removeItem(K_TOKEN); localStorage.removeItem(K_USUARIO); } catch (e) {}
    },

    // Páginas que exigem conta: sem login, manda para a tela de entrada. Devolve false se redirecionou.
    // Sem backend configurado (EP.apiConfigurada = false) o app funciona em "modo local" e não exige conta.
    exigir(pagina) {
      if (!EP.apiConfigurada || this.logado()) return true;
      window.location.replace("login.html?voltar=" + encodeURIComponent(pagina));
      return false;
    },
  };

  // Preferências do aparelho (ex.: usar GPS automaticamente)
  EP.preferencia = (chave, padrao) => {
    const prefs = ler(K_PREFS);
    return prefs && chave in prefs ? prefs[chave] : padrao;
  };
  EP.definirPreferencia = (chave, valor) => gravar(K_PREFS, { ...(ler(K_PREFS) || {}), [chave]: valor });
})();
