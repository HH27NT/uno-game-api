const authService = require('../services/authService');
const { validateRegister, validateLogin } = require('../validators/authValidators');
const { sendError, sendOk, sendResult } = require('../utils/httpResponse');
const { msg } = require('../i18n');

const register = async (req, res) => {
  const errorValidacion = validateRegister(req.body);
  if (errorValidacion) return sendError(res, errorValidacion);

  const resultado = await authService.register(req.body);
  sendResult(res, resultado.map(() => ({ message: msg('auth.registered') })), 201);
};

const login = async (req, res) => {
  const errorValidacion = validateLogin(req.body);
  if (errorValidacion) return sendError(res, errorValidacion);

  const { username, password } = req.body;
  const resultado = await authService.login(username, password);
  sendResult(res, resultado.map(({ token }) => ({ access_token: token })));
};

const logout = async (req, res) => {
  await authService.logout(req.player);
  sendOk(res, { message: msg('auth.loggedOut') });
};

const profile = async (req, res) => {
  res.json(authService.toPublicProfile(req.player));
};

module.exports = { register, login, logout, profile };
