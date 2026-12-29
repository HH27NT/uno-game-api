const request = require('supertest');
const app = require('../src/app');

const pedir = (lang) => {
  const req = request(app).get('/no-existe');
  return lang ? req.set('Accept-Language', lang) : req;
};

describe('idioma de las respuestas segun Accept-Language', () => {
  test.each([
    [undefined, 'ruta no encontrada'],
    ['es', 'ruta no encontrada'],
    ['es-AR,es;q=0.9,en;q=0.8', 'ruta no encontrada'],
    ['fr', 'ruta no encontrada'],
    ['en', 'route not found'],
    ['en-US,en;q=0.9,es;q=0.8', 'route not found'],
  ])('%s -> %s', async (lang, esperado) => {
    const res = await pedir(lang);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe(esperado);
    expect(res.headers.vary).toMatch(/Accept-Language/);
  });

  test('traduce los errores de validacion', async () => {
    const res = await request(app).post('/api/auth/login').set('Accept-Language', 'en').send({});
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('username or password is missing');
  });

  test('traduce los mensajes de exito', async () => {
    const res = await request(app).get('/').set('Accept-Language', 'en');
    expect(res.body.message).toBe('UNO backend running, see /api for the endpoints');
  });
});
