const { msg } = require('../i18n');

const requireNextTurn = (body = {}) => {
  if (!Array.isArray(body.players) || body.players.length === 0) return msg('validation.missingField', { field: 'players' });
  if (typeof body.currentPlayerIndex !== 'number') return msg('validation.missingField', { field: 'currentPlayerIndex' });
  return null;
};

const requirePlayTurn = (body = {}) => {
  if (typeof body.cardPlayed !== 'string' || !body.cardPlayed) return msg('validation.missingField', { field: 'cardPlayed' });
  if (!Array.isArray(body.players) || body.players.length === 0) return msg('validation.missingField', { field: 'players' });
  if (typeof body.currentPlayerIndex !== 'number') return msg('validation.missingField', { field: 'currentPlayerIndex' });
  if (!body.direction) return msg('validation.missingField', { field: 'direction' });
  return null;
};

const requireDrawTurn = (body = {}) => {
  if (!Array.isArray(body.playerHand)) return msg('validation.missingField', { field: 'playerHand' });
  if (!Array.isArray(body.deck)) return msg('validation.missingField', { field: 'deck' });
  if (typeof body.currentCard !== 'string' || !body.currentCard) return msg('validation.missingField', { field: 'currentCard' });
  return null;
};

module.exports = { requireNextTurn, requirePlayTurn, requireDrawTurn };
