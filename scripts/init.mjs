// Setup inicial cross-platform (Windows / Mac / Linux):
//   1. Copia .env.example a .env si no existe
//   2. Crea las tablas en SQLite (prisma db push)
//   3. Siembra datos (prisma db seed)
//
// Pensado para correrse con `npm run init`.

import { copyFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const log = (msg) => console.log(`\n→ ${msg}`);

if (!existsSync('.env')) {
  log('Copiando .env.example → .env');
  copyFileSync('.env.example', '.env');
} else {
  log('.env ya existe, lo respeto.');
}

function run(cmd, args) {
  const res = spawnSync(cmd, args, { stdio: 'inherit', shell: true });
  if (res.status !== 0) {
    console.error(`\n✖ Falló: ${cmd} ${args.join(' ')}`);
    process.exit(res.status ?? 1);
  }
}

log('prisma db push (creando tablas en SQLite y regenerando client)…');
run('npx', ['prisma', 'db', 'push']);

log('seed (datos de los 4 locales)…');
run('npm', ['run', 'db:seed']);

console.log('\n✓ Listo. Arranca la app con:  npm run dev');
console.log('  Contraseña por defecto:        grupbrillo');
console.log('  URL:                           http://localhost:3000');
