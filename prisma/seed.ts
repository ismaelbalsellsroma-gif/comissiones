// Seed de la base de datos.
// El contenido completo (4 locales, gerentes y 2-3 meses ficticios)
// se añade en la fase 3.

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seed pendiente de la fase 3.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
