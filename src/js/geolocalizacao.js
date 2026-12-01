// Geolocalização: usa o plugin @capacitor/geolocation no app Android
// e o navigator.geolocation do navegador quando roda como site.
import { Capacitor } from "@capacitor/core";
import { Geolocation } from "@capacitor/geolocation";

(function () {
  const EP = window.EP;

  const nativo = () => Capacitor.isNativePlatform();
  const plugin = () => (nativo() ? Geolocation : null);

  function erro(motivo, original) {
    const e = new Error(motivo);
    e.motivo = motivo; // "negada" | "indisponivel" | "tempo" | "sem-suporte"
    e.original = original;
    return e;
  }

  // Converte erros do plugin e do navegador em um motivo simples
  function traduzir(e) {
    if (e && e.motivo) return e;
    if (e && typeof e.code === "number") {
      return erro(e.code === 1 ? "negada" : e.code === 3 ? "tempo" : "indisponivel", e);
    }
    const msg = String((e && (e.message || e)) || "").toLowerCase();
    if (/denied|permission/.test(msg)) return erro("negada", e);
    if (/timeout|timed out/.test(msg)) return erro("tempo", e);
    return erro("indisponivel", e); // inclui "location services are not enabled" (GPS desligado)
  }

  EP.geo = {
    nativo,

    // "granted" | "denied" | "prompt"
    async permissao() {
      const G = plugin();
      try {
        if (G) {
          const r = await G.checkPermissions();
          if (r.location === "granted" || r.coarseLocation === "granted") return "granted";
          if (r.location === "denied" && r.coarseLocation === "denied") return "denied";
          return "prompt";
        }
        if (navigator.permissions && navigator.permissions.query) {
          return (await navigator.permissions.query({ name: "geolocation" })).state;
        }
      } catch (e) {}
      return "prompt";
    },

    // Pede permissão (se precisar) e devolve { lat, lng, precisao }
    async obter() {
      const G = plugin();
      if (G) {
        try {
          let estado = await this.permissao();
          if (estado === "denied") throw erro("negada");
          if (estado !== "granted") {
            const r = await G.requestPermissions({ permissions: ["location"] });
            if (r.location !== "granted" && r.coarseLocation !== "granted") throw erro("negada");
          }
          const pos = await G.getCurrentPosition({ enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 });
          return { lat: pos.coords.latitude, lng: pos.coords.longitude, precisao: pos.coords.accuracy };
        } catch (e) {
          throw traduzir(e);
        }
      }

      if (!navigator.geolocation) throw erro("sem-suporte");
      return new Promise((resolver, rejeitar) => {
        navigator.geolocation.getCurrentPosition(
          (pos) => resolver({ lat: pos.coords.latitude, lng: pos.coords.longitude, precisao: pos.coords.accuracy }),
          (e) => rejeitar(traduzir(e)),
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 }
        );
      });
    },

    // Busca a posição e guarda em EP.local (as distâncias passam a partir dela).
    // silencioso: só tenta se a permissão JÁ foi dada — nunca abre pedido de permissão nem mostra erro.
    async atualizar(opcoes) {
      const silencioso = opcoes && opcoes.silencioso;
      if (silencioso && EP.preferencia("localizacao", true) === false) return null; // desligado no perfil
      if (silencioso && (await this.permissao()) !== "granted") return null;
      try {
        const pos = await this.obter();
        EP.definirLocal(pos.lat, pos.lng);
        return EP.local;
      } catch (e) {
        if (silencioso) return null;
        throw e;
      }
    },

    mensagemErro(motivo) {
      return ({
        negada: "Permissão de localização negada. Ative nas configurações do aparelho.",
        indisponivel: "Não foi possível obter sua localização. Verifique se o GPS está ligado.",
        tempo: "Demorou demais para achar sua localização. Tente de novo.",
        "sem-suporte": "Este aparelho não informa a localização.",
      })[motivo] || "Não foi possível acessar sua localização.";
    },
  };
})();
