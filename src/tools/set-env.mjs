import { mkdirSync, writeFileSync } from 'node:fs';

const apiUrl = process.env.API_URL;
const googleClientId = process.env.GOOGLE_CLIENT_ID;

if (!apiUrl) {
  throw new Error('API_URL is not configured!');
}

if (!googleClientId) {
  throw new Error('GOOGLE_CLIENT_ID is not configured!');
}

const content = `
export const environment = {
  production: true,
  apiUrl: ${JSON.stringify(apiUrl)},
  googleClientId: ${JSON.stringify(googleClientId)},
};
`;

mkdirSync('src/environments', { recursive: true });

writeFileSync('src/environments/environment.ts', content);

console.log('Production environment generated!');
