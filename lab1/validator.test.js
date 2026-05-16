// A strong valid password returns valid: true and an empty reason.
const { isValidPassword } = require('./validator');

test('valid password', () => {
  const result = isValidPassword('StrongPass1');
  expect(result).toEqual({ valid: true, reason: '' });
});

//A 7-character password should fail with the "Too short" reason.

test('too short password', () => {
  const result = isValidPassword('Short1');
  expect(result).toEqual({ valid: false, reason: 'Too short (min 8 characters)' });
});

// A password with only lowercase + numbers should fail.
test('missing uppercase letter', () => {
  const result = isValidPassword('lowercase1');
  expect(result).toEqual({ valid: false, reason: 'Must contain an uppercase letter' });
});

// No number Letters only, even with uppercase, should fail.
test('missing number', () => {  const result = isValidPassword('NoNumbers');
  expect(result).toEqual({ valid: false, reason: 'Must contain a number' });
});

//Edge case What's the shortest possible valid password? Test exactly 8 chars.

test('exactly 8 characters', () => {
  const result = isValidPassword('Abcdef1G');
  expect(result).toEqual({ valid: true, reason: '' });
});

test('should handle string with only spaces', () => {
      const result = isValidPassword('        1A'); 
      expect(result.valid).toBe(true); 
    });