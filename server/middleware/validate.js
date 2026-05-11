// Lightweight request validation middleware
// Usage: validate(rules) where rules is an object of field: { required, type, min }

export const validate = (rules) => (req, res, next) => {
  const errors = [];
  const body = req.body;

  for (const [field, rule] of Object.entries(rules)) {
    const value = body[field];

    if (rule.required && (value === undefined || value === null || value === '')) {
      errors.push(`${field} is required`);
      continue;
    }

    if (value !== undefined && value !== null && value !== '') {
      if (rule.type === 'number' && isNaN(Number(value))) {
        errors.push(`${field} must be a number`);
      }
      if (rule.type === 'number' && rule.min !== undefined && Number(value) <= rule.min) {
        errors.push(`${field} must be greater than ${rule.min}`);
      }
      if (rule.type === 'string' && rule.maxLength && String(value).length > rule.maxLength) {
        errors.push(`${field} must be at most ${rule.maxLength} characters`);
      }
      if (rule.type === 'date' && isNaN(Date.parse(value))) {
        errors.push(`${field} must be a valid date`);
      }
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: errors.join(', ') });
  }

  next();
};
