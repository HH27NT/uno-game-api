// integracion: los endpoints reales responden en el idioma que pide cada cliente
const request = require('supertest');
const app = require('../src/app');
const sequelize = require('../src/config/database');

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

const post = (url, lang, body, token) => {
  const req = request(app).post(url).set('Accept-Language', lang);
  if (token) req.set('Authorization', token);
  return req.send(body);
};

const registrarYLoguear = async (username) => {
  const datos = { username, email: `${username}@correo.com`, password: '123456' };
  await post('/api/auth/register', 'es', datos);
  const login = await post('/api/auth/login', 'es', datos);
  return login.body.access_token;
};

const textos = {
  es: {
    registered: 'jugador registrado correctamente',
    taken: 'ese username ya esta registrado',
    short: 'el password debe tener minimo 6 caracteres',
    badLogin: 'usuario o password invalidos',
    badToken: 'token invalido o no se mando token',
    missing: 'falta game_id',
    noGame: 'el juego no existe',
    notEnough: 'se necesitan al menos 2 jugadores para iniciar',
    joined: 'te uniste al juego correctamente',
    onlyStart: 'solo el creador puede iniciar el juego',
    onlyEnd: 'solo el creador puede finalizar el juego',
    left: 'saliste del juego',
    started: 'el juego empezo',
    ended: 'el juego termino',
    finished: 'el juego ya habia terminado',
    loggedOut: 'sesion cerrada',
    player: 'jugador no encontrado',
    card: 'carta no encontrada',
    score: 'score no encontrado',
    internal: 'algo salio mal en el servidor',
  },
  en: {
    registered: 'player registered successfully',
    taken: 'that username is already taken',
    short: 'the password must be at least 6 characters long',
    badLogin: 'invalid username or password',
    badToken: 'missing or invalid token',
    missing: 'game_id is required',
    noGame: 'the game does not exist',
    notEnough: 'at least 2 players are needed to start',
    joined: 'you joined the game',
    onlyStart: 'only the creator can start the game',
    onlyEnd: 'only the creator can end the game',
    left: 'you left the game',
    started: 'the game has started',
    ended: 'the game has ended',
    finished: 'the game has already finished',
    loggedOut: 'logged out',
    player: 'player not found',
    card: 'card not found',
    score: 'score not found',
    internal: 'something went wrong on the server',
  },
};

describe.each(['es', 'en'])('respuestas de la api en %s', (lang) => {
  const txt = textos[lang];

  test('registro y login', async () => {
    const datos = { username: `reg_${lang}`, email: `reg_${lang}@correo.com`, password: '123456' };

    expect((await post('/api/auth/register', lang, datos)).body.message).toBe(txt.registered);
    expect((await post('/api/auth/register', lang, datos)).body.error).toBe(txt.taken);
    expect((await post('/api/auth/register', lang, { ...datos, password: '1' })).body.error).toBe(txt.short);
    expect((await post('/api/auth/login', lang, { ...datos, password: 'mala12' })).body.error).toBe(txt.badLogin);
  });

  test('token invalido y logout', async () => {
    const sinToken = await post('/api/auth/logout', lang, {});
    expect(sinToken.status).toBe(401);
    expect(sinToken.body.error).toBe(txt.badToken);

    const token = await registrarYLoguear(`out_${lang}`);
    expect((await post('/api/auth/logout', lang, {}, token)).body.message).toBe(txt.loggedOut);
  });

  test('flujo de la partida', async () => {
    const creador = await registrarYLoguear(`creador_${lang}`);
    const invitado = await registrarYLoguear(`invitado_${lang}`);
    const { body: game } = await post('/api/games', lang, { name: `mesa ${lang}` }, creador);
    const call = async (accion, token, body = { game_id: game.id }) => {
      const res = await post(`/api/games/${accion}`, lang, body, token);
      return res.body.message || res.body.error;
    };

    expect(await call('join', invitado, {})).toBe(txt.missing);
    expect(await call('join', invitado, { game_id: 9999 })).toBe(txt.noGame);
    expect(await call('start', creador)).toBe(txt.notEnough);
    expect(await call('join', invitado)).toBe(txt.joined);
    expect(await call('start', invitado)).toBe(txt.onlyStart);
    expect(await call('end', invitado)).toBe(txt.onlyEnd);
    expect(await call('leave', invitado)).toBe(txt.left);
    await call('join', invitado);
    expect(await call('start', creador)).toBe(txt.started);
    expect(await call('end', creador)).toBe(txt.ended);
    expect(await call('end', creador)).toBe(txt.finished);
  });

  test.each([
    ['/api/players/9999', 'player'],
    ['/api/cards/9999', 'card'],
    ['/api/scores/9999', 'score'],
  ])('404 en %s', async (url, clave) => {
    const res = await request(app).delete(url).set('Accept-Language', lang);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe(txt[clave]);
  });

  test('un json mal formado devuelve el error interno traducido', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Accept-Language', lang)
      .set('Content-Type', 'application/json')
      .send('{mal');
    expect(res.status).toBe(500);
    expect(res.body.error).toBe(txt.internal);
  });
});

test('dos pedidos seguidos en distinto idioma no se contaminan', async () => {
  const [en, es] = await Promise.all([
    post('/api/auth/login', 'en', {}),
    post('/api/auth/login', 'es', {}),
  ]);
  expect(en.body.error).toBe('username or password is missing');
  expect(es.body.error).toBe('faltan username o password');
});
