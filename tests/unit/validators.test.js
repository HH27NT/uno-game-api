const { msg } = require('../../src/i18n');
const { validateRegister, validateLogin } = require('../../src/validators/authValidators');
const { requireGameId } = require('../../src/validators/gameValidators');

describe('authValidators', () => {
  test('validateRegister pide los 3 campos', () => {
    expect(validateRegister({})).toEqual(msg('auth.missingRegisterFields'));
  });

  test('validateRegister pide password de minimo 6', () => {
    expect(validateRegister({ username: 'a', email: 'a@a.com', password: '123' })).toEqual(
      msg('auth.passwordTooShort')
    );
  });

  test('validateRegister no regresa error si todo esta bien', () => {
    expect(validateRegister({ username: 'a', email: 'a@a.com', password: '123456' })).toBeNull();
  });

  test('validateLogin pide username y password', () => {
    expect(validateLogin({})).toEqual(msg('auth.missingLoginFields'));
  });

  test('validateLogin no regresa error si todo esta bien', () => {
    expect(validateLogin({ username: 'a', password: '123456' })).toBeNull();
  });
});

describe('gameValidators', () => {
  test('requireGameId pide game_id', () => {
    expect(requireGameId({})).toEqual(msg('validation.missingField', { field: 'game_id' }));
  });

  test('requireGameId no regresa error si viene game_id', () => {
    expect(requireGameId({ game_id: 5 })).toBeNull();
  });
});
