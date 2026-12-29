// carga public/i18n.js y public/app.js con un navegador de mentira, sin dependencias extra
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const source = ['i18n.js', 'app.js']
  .map((file) => fs.readFileSync(path.join(__dirname, '../../public', file), 'utf8'))
  .join('\n');

const fakeElement = (attrs = {}, dataset = {}) => {
  const listeners = {};
  const classes = new Set();
  return {
    dataset,
    attrs: { ...attrs },
    textContent: '',
    innerHTML: '',
    value: '',
    listeners,
    classList: {
      add: (c) => classes.add(c),
      remove: (c) => classes.delete(c),
      contains: (c) => classes.has(c),
      toggle: (c, on) => (on ? classes.add(c) : classes.delete(c)),
    },
    addEventListener: (type, fn) => {
      listeners[type] = fn;
    },
    getAttribute(name) {
      return this.attrs[name];
    },
    setAttribute(name, value) {
      this.attrs[name] = value;
    },
  };
};

const loadClient = (savedLang) => {
  const elements = {};
  const storage = savedLang ? { uno_lang: savedLang } : {};
  const nodes = {
    '[data-i18n]': [fakeElement({}, { i18n: 'game.draw' })],
    '[data-i18n-placeholder]': [fakeElement({ 'data-i18n-placeholder': 'auth.username' })],
    '[data-i18n-title]': [fakeElement({ 'data-i18n-title': 'lobby.maxPlayers' })],
    '[data-i18n-aria-label]': [fakeElement({ 'data-i18n-aria-label': 'header.language' })],
  };
  const document = {
    documentElement: {},
    getElementById: (id) => (elements[id] ||= fakeElement()),
    querySelectorAll: (selector) => nodes[selector] || [],
  };
  const localStorage = {
    getItem: (key) => storage[key] ?? null,
    setItem: (key, value) => {
      storage[key] = value;
    },
    removeItem: (key) => delete storage[key],
  };
  const fetch = jest.fn().mockResolvedValue({ ok: false, json: async () => ({}) });
  const context = vm.createContext({ document, localStorage, fetch });
  vm.runInContext(source, context);

  return {
    document,
    storage,
    fetch,
    el: document.getElementById,
    node: (selector) => nodes[selector][0],
    run: (code) => vm.runInContext(code, context),
    choose: (lang) => document.getElementById('lang-select').listeners.change({ target: { value: lang } }),
  };
};

describe('idioma en el navegador', () => {
  test('sin nada guardado arranca en espanol', () => {
    const client = loadClient();
    expect(client.document.documentElement.lang).toBe('es');
    expect(client.el('lang-select').value).toBe('es');
    expect(client.node('[data-i18n]').textContent).toBe('Robar carta');
  });

  test('con ingles guardado traduce texto, placeholder, title y aria-label', () => {
    const client = loadClient('en');
    expect(client.document.documentElement.lang).toBe('en');
    expect(client.el('lang-select').value).toBe('en');
    expect(client.node('[data-i18n]').textContent).toBe('Draw card');
    expect(client.node('[data-i18n-placeholder]').attrs.placeholder).toBe('username');
    expect(client.node('[data-i18n-title]').attrs.title).toBe('max players');
    expect(client.node('[data-i18n-aria-label]').attrs['aria-label']).toBe('Language');
  });

  test('al cambiar el selector traduce, guarda la eleccion y limpia los mensajes', () => {
    const client = loadClient();
    client.el('game-message').textContent = 'no es tu turno';

    client.choose('en');

    expect(client.storage.uno_lang).toBe('en');
    expect(client.node('[data-i18n]').textContent).toBe('Draw card');
    expect(client.el('game-message').textContent).toBe('');
  });

  test('las llamadas a la api mandan Accept-Language con el idioma elegido', async () => {
    const client = loadClient('en');
    await expect(client.run("apiFetch('/games')")).rejects.toThrow('something went wrong');
    expect(client.fetch.mock.calls.at(-1)[1].headers['Accept-Language']).toBe('en');

    client.choose('es');
    await expect(client.run("apiFetch('/games')")).rejects.toThrow('ocurrio un error');
    expect(client.fetch.mock.calls.at(-1)[1].headers['Accept-Language']).toBe('es');
  });
});
