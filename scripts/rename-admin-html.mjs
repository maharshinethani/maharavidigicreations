import { renameSync, existsSync } from 'node:fs';

// Capacitor requires the web entry point to be named index.html inside webDir.
const from = 'dist-admin/admin-app.html';
const to = 'dist-admin/index.html';
if (existsSync(from)) renameSync(from, to);
if (!existsSync(to)) {
  console.error('Missing dist-admin/index.html after build');
  process.exit(1);
}
