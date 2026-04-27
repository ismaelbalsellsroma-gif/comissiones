#!/usr/bin/env bash
# Se ejecuta cada vez que arranca el codespace.
# Lanza 'npm run dev' en background si no está corriendo ya.

cd /workspaces/comissiones

if pgrep -f "next dev" > /dev/null; then
  echo "✓ Dev server ya activo."
  exit 0
fi

echo "→ Arrancando 'npm run dev' en background. Logs: /tmp/dev.log"
nohup npm run dev > /tmp/dev.log 2>&1 &
disown

# Espera unos segundos para que el puerto se abra y se reenvíe.
for _ in $(seq 1 30); do
  if grep -q "Ready" /tmp/dev.log 2>/dev/null; then
    echo "✓ Listo en http://localhost:3000  (en Codespaces, abre el aviso del puerto 3000)"
    exit 0
  fi
  sleep 1
done

echo "Aviso: el dev server tarda más de lo habitual. Revisa /tmp/dev.log."
