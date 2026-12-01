// Tudo que as páginas têm em comum, na ordem certa
import "./lib.js";
import "./dados.js";
import "./api.js";
import "./sessao.js";
import "./util.js";
import "./geolocalizacao.js";
import "./layout.js";

// Recupera os favoritos persistidos na conta autenticada.
window.EP.pronto.then(() => window.EP.sincronizarFavoritos?.());
