const { DEFAULT_LANG, LANGS } = require('../i18n');

// elige el idioma de la respuesta segun Accept-Language; sin header o con uno que no
// tenemos, queda el idioma por default
const language = (req, res, next) => {
  const header = req.headers['accept-language'];
  res.locals.lang = (header && req.acceptsLanguages(LANGS)) || DEFAULT_LANG;
  res.vary('Accept-Language');
  next();
};

module.exports = language;
