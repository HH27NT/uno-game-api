const { msg } = require('../i18n');

// srp: esto solo valida forma de los datos, no toca el service ni la respuesta http
const validateRegister = ({ username, email, password } = {}) => {
  if (!username || !email || !password) return msg('auth.missingRegisterFields');
  if (password.length < 6) return msg('auth.passwordTooShort');
  return null;
};

const validateLogin = ({ username, password } = {}) => {
  if (!username || !password) return msg('auth.missingLoginFields');
  return null;
};

module.exports = { validateRegister, validateLogin };
