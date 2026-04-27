#!/usr/bin/env bash
# Se ejecuta una sola vez, justo después de crear el contenedor.
# Instala dependencias, aplica el schema de Prisma y siembra datos.

set -e
cd /workspaces/comissiones

echo "→ npm install…"
npm install

echo "→ esperando a Postgres y aplicando schema…"
for _ in $(seq 1 30); do
  if npx prisma db push --skip-generate 2>/dev/null; then
    break
  fi
  sleep 2
done

echo "→ seed…"
npx prisma db seed

# Crea un .env también, por si el usuario quiere correr scripts manualmente
cat > .env <<EOF
DATABASE_URL="${DATABASE_URL}"
APP_PASSWORD="${APP_PASSWORD}"
EOF

echo ""
echo "✓ Setup completado."
echo "  Contraseña de la app: ${APP_PASSWORD}"
echo "  El dev server arrancará automáticamente en el puerto 3000."
