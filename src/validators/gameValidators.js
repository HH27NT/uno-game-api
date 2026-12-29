const { msg } = require('../i18n');

const requireGameId = (source = {}) => {
  if (!source.game_id) return msg('validation.missingField', { field: 'game_id' });
  return null;
};

const requirePlayCard = (source = {}) => {
  if (!source.game_id) return msg('validation.missingField', { field: 'game_id' });
  if (!source.card_id) return msg('validation.missingField', { field: 'card_id' });
  return null;
};

const requireChallenge = (source = {}) => {
  if (!source.game_id) return msg('validation.missingField', { field: 'game_id' });
  if (!source.challenged_player_id) return msg('validation.missingField', { field: 'challenged_player_id' });
  return null;
};

module.exports = { requireGameId, requirePlayCard, requireChallenge };
