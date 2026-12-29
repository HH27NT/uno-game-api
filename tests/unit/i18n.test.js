const fs = require('fs');
const path = require('path');
const i18n = require('../../public/i18n');

const readPublic = (file) => fs.readFileSync(path.join(__dirname, '../../public', file), 'utf8');
const { es, en } = i18n.translations;

describe('i18n del cliente', () => {
  afterEach(() => i18n.setLang('es'));

  test('todos los idiomas tienen las mismas claves y parametros', () => {
    const params = (dict) =>
      Object.fromEntries(Object.keys(dict).sort().map((k) => [k, (dict[k].match(/\{\w+\}/g) || []).sort()]));
    expect(params(en)).toEqual(params(es));
  });

  test('las claves usadas en index.html y app.js existen', () => {
    const htmlKeys = [...readPublic('index.html').matchAll(/data-i18n(?:-[\w-]+)?="([^"]+)"/g)].map((m) => m[1]);
    const jsKeys = [...readPublic('app.js').matchAll(/\bt\('([^']+)'/g)].map((m) => m[1]);
    expect(htmlKeys.length).toBeGreaterThan(0);
    expect(jsKeys.length).toBeGreaterThan(0);
    expect([...htmlKeys, ...jsKeys].filter((k) => !(k in es))).toEqual([]);
  });

  test('traduce segun el idioma y reemplaza parametros', () => {
    expect(i18n.t('game.cardCount', { count: 3 })).toBe('3 cartas');
    i18n.setLang('en');
    expect(i18n.t('game.cardCount', { count: 0 })).toBe('0 cards');
  });

  test('un idioma desconocido vuelve a espanol', () => {
    i18n.setLang('fr');
    expect(i18n.getLang()).toBe('es');
    i18n.setLang(null);
    expect(i18n.getLang()).toBe('es');
  });
});
