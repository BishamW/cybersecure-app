const commonPasswords = require('./commonPasswords');

const checkPasswordStrength = (password) => {
  const result = {
    score: 0,
    strength: 'Very Weak',
    feedback: [],
    isCommon: false,
    passed: false
  };

  // Check if password is in the common list
  if (commonPasswords.includes(password.toLowerCase())) {
    result.isCommon = true;
    result.feedback.push('This is one of the 1000 most common passwords. Choose something unique.');
    result.strength = 'Very Weak';
    return result;
  }

  // Length checks
  if (password.length < 8) {
    result.feedback.push('Password must be at least 8 characters long.');
  } else if (password.length >= 8) {
    result.score += 1;
  }

  if (password.length >= 12) result.score += 1;
  if (password.length >= 16) result.score += 1;

  // Character variety checks
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumbers = /[0-9]/.test(password);
  const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);

  if (!hasUppercase) result.feedback.push('Add uppercase letters (A-Z).');
  else result.score += 1;

  if (!hasLowercase) result.feedback.push('Add lowercase letters (a-z).');
  else result.score += 1;

  if (!hasNumbers) result.feedback.push('Add numbers (0-9).');
  else result.score += 1;

  if (!hasSpecial) result.feedback.push('Add special characters (!@#$%^&*).');
  else result.score += 1;

  // Repeated characters check
  if (/(.)\1{2,}/.test(password)) {
    result.feedback.push('Avoid repeating characters (e.g. aaa, 111).');
    result.score = Math.max(0, result.score - 1);
  }

  // Sequential characters check
  if (/(?:abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz|012|123|234|345|456|567|678|789)/i.test(password)) {
    result.feedback.push('Avoid sequential characters (e.g. abc, 123).');
    result.score = Math.max(0, result.score - 1);
  }

  // Determine strength label
  if (result.score <= 1) result.strength = 'Very Weak';
  else if (result.score === 2) result.strength = 'Weak';
  else if (result.score === 3) result.strength = 'Fair';
  else if (result.score === 4) result.strength = 'Good';
  else if (result.score === 5) result.strength = 'Strong';
  else if (result.score >= 6) result.strength = 'Very Strong';

  // Must pass minimum criteria to be accepted
  result.passed = result.score >= 4 && !result.isCommon && password.length >= 8;

  if (result.passed && result.feedback.length === 0) {
    result.feedback.push('Great password!');
  }

  return result;
};

module.exports = { checkPasswordStrength };