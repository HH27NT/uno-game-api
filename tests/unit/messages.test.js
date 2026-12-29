const fs = require('fs');
const path = require('path');
const translations = require('../../src/i18n/translations');
const { msg, translate } = require('../../src/i18n');
const { sendResult } = require('../../src/utils/httpResponse');
const Result = require('../../src/utils/result');

const { es, en } = translations;
const SRC = path.join(__dirname, '../../src');

describe('mensajes de la api', () => {
  test('todos los idiomas tienen las mismas claves y parametros', () => {
    const params = (dict) =>
      Object.fromEntries(Object.keys(dict).sort().map((k) => [k, (dict[k].match(/\{\w+\}/g) || []).sort()]));
    expect(params(en)).toEqual(params(es));
  });

  test('las claves usadas en src existen, y no sobra ninguna', () => {
    const usadas = fs
      .readdirSync(SRC, { recursive: true })
      .filter((file) => file.endsWith('.js'))
      .flatMap((file) => [...fs.readFileSync(path.join(SRC, file), 'utf8').matchAll(/\bmsg\(\s*'([^']+)'/g)])
      .map((m) => m[1]);
    expect([...new Set(usadas)].sort()).toEqual(Object.keys(es).sort());
  });

  test('traduce segun el idioma, con espanol por default', () => {
    const mensaje = msg('game.won', { player: 'ana' });
    expect(translate(mensaje)).toBe('ana gano la partida!');
    expect(translate(mensaje, 'en')).toBe('ana has won the game!');
  });

  test('un string suelto (ej. error de sequelize) pasa sin cambios', () => {
    expect(translate('Validation error', 'es')).toBe('Validation error');
  });

  test('sendResult traduce el message sin perder el resto del value', () => {
    const res = { locals: { lang: 'en' } };
    res.status = jest.fn(() => res);
    res.json = jest.fn(() => res);
    sendResult(res, Result.ok({ message: msg('game.cardPlayed', { player: 'ana' }), nextPlayer: 'beto' }));
    expect(res.json).toHaveBeenCalledWith({ message: 'ana played the card. Turn ended.', nextPlayer: 'beto' });
  });
});
