const dotenv = require('dotenv');

dotenv.config();

const parseOrigins = (clientUrl) => {
  if (!clientUrl) return [];
  return clientUrl
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

const env = {
  PORT: parseInt(process.env.PORT, 10) || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGODB_URI: process.env.MONGODB_URI || '',
  JWT_SECRET: process.env.JWT_SECRET || '',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1d',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  ALLOWED_ORIGINS: parseOrigins(process.env.CLIENT_URL || 'http://localhost:5173'),
};

const validateEnv = () => {
  const missing = [];
  if (!env.MONGODB_URI) missing.push('MONGODB_URI');
  if (!env.JWT_SECRET) missing.push('JWT_SECRET');

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variable(s): ${missing.join(', ')}. Please configure them in your environment or .env file.`
    );
  }

  if (env.JWT_SECRET.length < 32 && env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be at least 32 characters long in production.');
  }
};

module.exports = { env, validateEnv };

