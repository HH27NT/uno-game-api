// textos de la interfaz en cada idioma. Para agregar un idioma: sumarlo aca y en el
// <select id="lang-select"> de index.html
const i18n = (() => {
  const STORAGE_KEY = 'uno_lang';
  const DEFAULT_LANG = 'es';

  const translations = {
    es: {
      'header.language': 'Idioma',
      'header.logout': 'salir',

      'auth.loginTab': 'Iniciar sesion',
      'auth.registerTab': 'Registrarse',
      'auth.username': 'usuario',
      'auth.email': 'email',
      'auth.password': 'password',
      'auth.passwordMin': 'password (minimo 6)',
      'auth.loginSubmit': 'Entrar',
      'auth.registerSubmit': 'Registrarme',
      'auth.registered': 'listo, ahora inicia sesion',

      'lobby.title': 'Lobby',
      'lobby.gameName': 'nombre de la partida',
      'lobby.maxPlayers': 'max jugadores',
      'lobby.create': 'Crear partida',
      'lobby.refresh': 'Refrescar lista',
      'lobby.colId': 'ID',
      'lobby.colName': 'Nombre',
      'lobby.colStatus': 'Estado',
      'lobby.colPlayers': 'Jugadores',
      'lobby.unnamed': '(sin nombre)',
      'lobby.enter': 'entrar',

      'game.back': '\u2190 volver al lobby',
      'game.title': 'Partida #{id} - {name}',
      'game.unnamed': 'sin nombre',
      'game.status': 'estado: {status}',
      'game.players': 'Jugadores',
      'game.cardCount': '{count} cartas',
      'game.cardCountOne': '1 carta',
      'game.start': 'Iniciar partida',
      'game.end': 'Terminar partida',
      'game.leave': 'Salir de la partida',
      'game.deck': 'Mazo',
      'game.discard': 'Descarte',
      'game.pickColor': 'Elegi un color para el comodin:',
      'game.draw': 'Robar carta',
      'game.sayUno': 'Decir UNO',
      'game.challenge': 'Desafiar (no dijo UNO)',
      'game.history': 'Historial',
      'game.hand': 'Tu mano',

      'status.waiting': 'esperando',
      'status.in_progress': 'en curso',
      'status.finished': 'terminada',

      'error.generic': 'ocurrio un error',
    },

    en: {
      'header.language': 'Language',
      'header.logout': 'log out',

      'auth.loginTab': 'Log in',
      'auth.registerTab': 'Sign up',
      'auth.username': 'username',
      'auth.email': 'email',
      'auth.password': 'password',
      'auth.passwordMin': 'password (at least 6 characters)',
      'auth.loginSubmit': 'Log in',
      'auth.registerSubmit': 'Sign up',
      'auth.registered': 'all set, now log in',

      'lobby.title': 'Lobby',
      'lobby.gameName': 'game name',
      'lobby.maxPlayers': 'max players',
      'lobby.create': 'Create game',
      'lobby.refresh': 'Refresh list',
      'lobby.colId': 'ID',
      'lobby.colName': 'Name',
      'lobby.colStatus': 'Status',
      'lobby.colPlayers': 'Players',
      'lobby.unnamed': '(unnamed)',
      'lobby.enter': 'enter',

      'game.back': '\u2190 back to lobby',
      'game.title': 'Game #{id} - {name}',
      'game.unnamed': 'unnamed',
      'game.status': 'status: {status}',
      'game.players': 'Players',
      'game.cardCount': '{count} cards',
      'game.cardCountOne': '1 card',
      'game.start': 'Start game',
      'game.end': 'End game',
      'game.leave': 'Leave game',
      'game.deck': 'Deck',
      'game.discard': 'Discard',
      'game.pickColor': 'Choose a color for the wild card:',
      'game.draw': 'Draw card',
      'game.sayUno': 'Say UNO',
      'game.challenge': "Challenge (didn't say UNO)",
      'game.history': 'History',
      'game.hand': 'Your hand',

      'status.waiting': 'waiting',
      'status.in_progress': 'in progress',
      'status.finished': 'finished',

      'error.generic': 'something went wrong',
    },
  };

  let lang = DEFAULT_LANG;

  const getLang = () => lang;

  const setLang = (next) => {
    lang = Object.hasOwn(translations, next) ? next : DEFAULT_LANG;
  };

  const loadLang = () => setLang(localStorage.getItem(STORAGE_KEY));

  const saveLang = () => localStorage.setItem(STORAGE_KEY, lang);

  // si falta una clave se muestra la clave misma, asi el error salta a la vista
  const t = (key, params = {}) =>
    (translations[lang][key] ?? key).replace(/\{(\w+)\}/g, (match, name) => params[name] ?? match);

  // traduce lo que esta fijo en el html; lo dinamico lo vuelve a pintar app.js
  const applyTranslations = () => {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach((node) => {
      node.textContent = t(node.dataset.i18n);
    });
    ['placeholder', 'title', 'aria-label'].forEach((attr) => {
      document.querySelectorAll(`[data-i18n-${attr}]`).forEach((node) => {
        node.setAttribute(attr, t(node.getAttribute(`data-i18n-${attr}`)));
      });
    });
  };

  return { translations, getLang, setLang, loadLang, saveLang, t, applyTranslations };
})();

// en el navegador queda como global; el export es solo para los tests
if (typeof module !== 'undefined') module.exports = i18n;
