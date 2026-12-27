const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;

export const validateEmail = (email) => {
  if (!email?.trim()) return 'Email is required.';
  if (!EMAIL_REGEX.test(email.trim())) return 'Please enter a valid email address.';
  return '';
};

export const validatePassword = (password, label = 'Password') => {
  if (!password) return `${label} is required.`;
  if (password.length < 8) return `${label} must be at least 8 characters.`;
  if (!PASSWORD_REGEX.test(password)) {
    return `${label} must include uppercase, lowercase, and a number.`;
  }
  return '';
};

export const validateTaskForm = (values) => {
  const errors = {};
  const title = values.title?.trim() || '';

  if (!title) {
    errors.title = 'Task title is required.';
  } else if (title.length < 2) {
    errors.title = 'Title must be at least 2 characters.';
  } else if (title.length > 120) {
    errors.title = 'Title cannot exceed 120 characters.';
  }

  if (values.description && values.description.length > 2000) {
    errors.description = 'Description cannot exceed 2000 characters.';
  }

  return errors;
};

