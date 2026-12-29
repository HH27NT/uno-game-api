const path = require('path');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const routes = require('./routes');
const logger = require('./config/logger');
const language = require('./middlewares/language');
const { sendError, sendOk } = require('./utils/httpResponse');
const { msg } = require('./i18n');

const app = express();

app.use(cors());
app.use(language);
app.use(express.json());

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('combined', { stream: { write: (msg) => logger.info(msg.trim()) } }));
}

app.use('/api', routes);
app.use('/app', express.static(path.join(__dirname, '..', 'public')));

app.get('/', (req, res) => {
  sendOk(res, { message: msg('server.running') });
});

app.use((req, res) => {
  sendError(res, msg('server.routeNotFound'), 404);
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  logger.error(err.message, { stack: err.stack });
  sendError(res, msg('server.internalError'), 500);
});

module.exports = app;
