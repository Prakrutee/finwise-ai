// ── Jest Global Setup ─────────────────────────────────────────────────────────
// Provides baseline env vars so the test process can boot without a full .env.
// These values are for the local dev Docker database — never used in production.

process.env['NODE_ENV'] = 'test';

// Provide fallback env vars for test environments that don't have a .env file.
// These match the docker-compose.yml dev credentials used locally.
if (!process.env['DATABASE_URL']) {
  process.env['DATABASE_URL'] = 'postgresql://finwise:dev_secret_changeme@localhost:5432/finwise_dev?schema=public';
}
if (!process.env['JWT_ACCESS_SECRET']) {
  process.env['JWT_ACCESS_SECRET'] = 'test_access_secret_at_least_32_chars_xxxx';
}
if (!process.env['JWT_REFRESH_SECRET']) {
  process.env['JWT_REFRESH_SECRET'] = 'test_refresh_secret_at_least_32_chars_xxxx';
}
