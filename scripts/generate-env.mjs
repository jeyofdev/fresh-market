import { config } from 'dotenv';
import { writeFileSync } from 'node:fs';

config();

const isProduction = process.env.NODE_ENV === 'production';

const apiUrl = isProduction ? process.env.API_URL_PRODUCTION : process.env.API_URL;

const stripePublishableKey = process.env.STRIPE_PUBLISHABLE_KEY;

if (!apiUrl || !stripePublishableKey) {
  throw new Error('Variables d’environnement manquantes.');
}

const content = `export const environment = {
  production: ${isProduction},
  apiUrl: '${apiUrl}',
  stripePublishableKey: '${stripePublishableKey}',
};
`;

const targetFile = isProduction
  ? 'src/environments/environment.ts'
  : 'src/environments/environment.development.ts';

writeFileSync(targetFile, content);

console.log(`Environment ${isProduction ? 'production' : 'development'} généré.`);
