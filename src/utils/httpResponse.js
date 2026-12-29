const { Message, translate } = require('../i18n');

const sendError = (res, message, status = 400) =>
  res.status(status).json({ error: translate(message, res.locals?.lang) });

const sendOk = (res, value, status = 200) => {
  const body =
    value?.message instanceof Message ? { ...value, message: translate(value.message, res.locals?.lang) } : value;
  return res.status(status).json(body);
};

const sendResult = (res, resultado, okStatus = 200) =>
  resultado.match({
    ok: (value) => sendOk(res, value, okStatus),
    fail: ({ message, status }) => sendError(res, message, status),
  });

module.exports = { sendError, sendOk, sendResult };
