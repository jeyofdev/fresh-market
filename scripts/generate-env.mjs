import { dirname, join } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

import { config } from 'dotenv';
import { fileURLToPath } from 'node:url';

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const projectRoot = dirname(scriptDirectory);

const envPath = join(projectRoot, '.env');

const { error } = config({ path: envPath });

if (error) {
  throw new Error(`Impossible de charger ${envPath}`, { cause: error });
}

const isProduction = process.env.NODE_ENV === 'production';

const apiUrl = isProduction ? process.env.API_URL_PRODUCTION : process.env.API_URL;

const stripePublishableKey = process.env.STRIPE_PUBLISHABLE_KEY;

if (!apiUrl || !stripePublishableKey) {
  throw new Error('Variables d’environnement Angular manquantes.');
}

const content = `export const environment = {
  production: ${isProduction},
  apiUrl: '${apiUrl}',
  stripePublishableKey: '${stripePublishableKey}',
};
`;

const fileName = isProduction ? 'environment.ts' : 'environment.development.ts';

const targetFile = join(projectRoot, 'src', 'environments', fileName);

mkdirSync(dirname(targetFile), { recursive: true });

writeFileSync(targetFile, content, 'utf8');

console.log(`Environment ${isProduction ? 'production' : 'development'} généré.`);
