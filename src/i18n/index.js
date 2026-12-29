const translations = require('./translations');

const DEFAULT_LANG = 'es';
const LANGS = Object.keys(translations);

// mensaje todavia sin traducir. Los services y validators no saben en que idioma esta el
// cliente, asi que devuelven esto y se traduce recien al armar la respuesta (httpResponse.js)
class Message {
  constructor(key, params) {
    this.key = key;
    this.params = params;
  }
}

const msg = (key, params = {}) => new Message(key, params);

// los strings pasan tal cual: son errores que vienen de afuera (ej. err.message de sequelize)
const translate = (message, lang = DEFAULT_LANG) => {
  if (!(message instanceof Message)) return message;
  const text = translations[lang][message.key] ?? message.key;
  return text.replace(/\{(\w+)\}/g, (match, name) => message.params[name] ?? match);
};

module.exports = { DEFAULT_LANG, LANGS, Message, msg, translate };
