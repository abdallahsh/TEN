import { config } from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(__dirname, '../.env.local');

const result = config({ path: envPath });
if (result.error) {
  console.error('Error loading .env.local file:', result.error);
}

// Validate required environment variables
const requiredVars = [
  'PORT', 
  'DB_URI', 
  'telegram_token',
  'base_url',
  'user_agent'
];

requiredVars.forEach(varName => {
  if (!process.env[varName]) {
    console.error(`Missing required environment variable: ${varName}`);
  }
});

// Validate URL format for base_url
if (process.env.base_url && !process.env.base_url.startsWith('http')) {
  console.error('Invalid base_url format. Must start with http:// or https://');
  process.exit(1);
}

// Export all variables needed by scrapers
export const {
  base_url,
  user_agent,
  login_url,
  email,
  password,
  email1,
  password1,
  PORT,
  NODE_ENV,
  DB_URI,
  telegram_token,
  MINI_APP_URL,
} = process.env;

