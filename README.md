# Retribución variable — Grup Brillo

App interna para seguir mes a mes los KPIs y el bonus variable de los gerentes
de los 4 locales de Grup Brillo (Braseria Isidro, Nyam Nyam, El Barri, El
Bodegón). Los datos se introducen manualmente; no hay integraciones externas.

## Stack

- Next.js 16 (App Router) con TypeScript estricto
- Tailwind CSS 4 + componentes estilo shadcn/ui
- Prisma 6 sobre Postgres (Vercel Postgres o Neon)
- Recharts para gráficos
- Vitest para el módulo de cálculo
- ESLint + Prettier

## Fase actual

**Fases 1 y 2 completas.**

Fase 1 — Setup:

- Proyecto Next.js configurado con todas las dependencias.
- `prisma/schema.prisma` con el modelo de datos completo.
- Estructura de carpetas según la especificación, con placeholders en las
  pantallas que se construyen en fases posteriores.
- Autenticación simple por contraseña (cookie httpOnly firmada con HMAC) ya
  funcional, con middleware que protege todo el grupo `(app)`.
- Configuración de Vitest, Prettier y ESLint.

Fase 2 — Módulo de cálculo puro:

- `src/lib/calculo/` con los 3 bloques (A, B, C), determinación de nivel,
  bonus, condiciones mínimas, consistencia trimestral y mensajes accionables.
- Sin dependencias de Prisma ni UI: son funciones puras.
- 58 tests en Vitest cubriendo los 8 grupos del prompt (umbrales de bloques,
  escalonados, límites de nivel, activación por condiciones mínimas,
  consistencia, datos incompletos, integración).
- Script de demo: `npx tsx scripts/demo-isidro.ts` calcula un caso real y
  lo imprime por consola.

Próxima parada: Fase 3 (BD + seed).

## Variables de entorno

`npm run init` te crea un `.env` a partir de `.env.example`. Si quieres
hacerlo a mano, copia el fichero y ajusta:

| Variable       | Uso                                                                                            |
| -------------- | ---------------------------------------------------------------------------------------------- |
| `DATABASE_URL` | Local: `file:./dev.db` (SQLite). Producción: cadena de Postgres (Vercel Postgres / Neon).      |
| `APP_PASSWORD` | Contraseña de acceso a la app (también firma la cookie de sesión).                             |

Al cambiar `APP_PASSWORD` se invalidan todas las sesiones existentes.

## Desarrollo local (Windows / Mac / Linux)

Sólo necesitas Node 20+. La BD por defecto es SQLite (un fichero local,
sin servicios externos).

```bash
git clone https://github.com/ismaelbalsellsroma-gif/comissiones
cd comissiones
git checkout claude/commission-tracking-app-iLeZG
npm install
npm run init     # crea .env, aplica el schema y siembra los 4 locales
npm run dev
```

Abre http://localhost:3000. La contraseña por defecto es `grupbrillo`.

> El fichero SQLite vive en `prisma/dev.db` (gitignored). Para empezar de
> cero borra ese fichero y vuelve a `npm run init`.

### Cambiar a Postgres

Para producción (Vercel + Neon, etc.) edita `prisma/schema.prisma` y
cambia el `provider` a `"postgresql"`, luego pon una `DATABASE_URL` de
Postgres en `.env` y aplica con `npx prisma db push`.

### Tests

```bash
npm test           # ejecución única
npm run test:watch # modo watch
```

### Formato y lint

```bash
npm run format       # aplica Prettier
npm run format:check # comprueba sin modificar
npm run lint
```

## Estructura del repo

```
src/
  app/
    (auth)/login/     # pantalla de contraseña
    (app)/            # rutas protegidas por middleware
      local/[localId]/
      comparativa/
      configuracion/
    api/auth/         # POST contraseña · DELETE logout
  lib/
    auth/session.ts   # helpers de cookie firmada (TODO: NextAuth)
    calculo/          # módulo puro (se implementa en fase 2)
    db/client.ts      # Prisma singleton
    types.ts
    utils.ts          # cn()
  components/ui/      # shadcn: Button, Input, Label, Card
middleware.ts         # protege (app) con la cookie
prisma/
  schema.prisma
  seed.ts             # placeholder, se completa en fase 3
```

## Autenticación

La fase 1 usa una sola contraseña global (`APP_PASSWORD`). El flujo:

1. Visita cualquier ruta de `(app)` sin cookie → redirige a `/login`.
2. El usuario envía la contraseña al `POST /api/auth`.
3. Si coincide, el servidor firma un token `issuedAt.HMAC(issuedAt)` con
   `APP_PASSWORD` como secret y lo guarda en cookie httpOnly (30 días).
4. `middleware.ts` verifica la firma en cada petición.

Cuando se añada NextAuth (fase futura), esta capa se reemplaza:

- `src/lib/auth/session.ts` se convierte en wrappers sobre `getServerSession`.
- `middleware.ts` pasa a delegar en el middleware de NextAuth.
- El modelo `User` del schema ya está preparado.

Los puntos a cambiar están marcados con `// TODO: auth` / `// TODO: NextAuth`.

## Probar en GitHub Codespaces

La forma más rápida de ver la app sin instalar nada en local: abre un
Codespace y el `.devcontainer/` se encarga de Postgres, dependencias,
schema, seed y dev server.

1. En GitHub: **Code → Codespaces → Create codespace on
   `claude/commission-tracking-app-iLeZG`** (o la rama que corresponda).
2. Espera 1-2 minutos al primer arranque (instala dependencias y siembra
   datos). Verás los logs en la pestaña inferior de VS Code.
3. Cuando aparezca el aviso «Port 3000 was forwarded», ábrelo en el
   navegador.
4. Contraseña por defecto: `grupbrillo` (definida en
   `.devcontainer/docker-compose.yml`; cámbiala antes de compartir el
   Codespace si quieres algo distinto).

Al detener y volver a arrancar el Codespace, los datos persisten en el
volumen de Postgres y el dev server vuelve a levantarse solo.

## Despliegue en Vercel

1. **Subir el repo a GitHub** (ya conectado a `ismaelbalsellsroma-gif/comissiones`).
2. En Vercel, importar el repo y dejar la configuración por defecto
   (Next.js detectado automáticamente).
3. **Base de datos**:
   - **Opción A — Vercel Postgres**: Storage → Create Database → Postgres.
     Vercel conecta la env `DATABASE_URL` automáticamente al proyecto.
   - **Opción B — Neon**: Crea un proyecto gratuito en
     [neon.tech](https://neon.tech) y copia la cadena de conexión pooled a
     Vercel como `DATABASE_URL`.
4. **Env vars en Vercel** (Settings → Environment Variables):
   - `DATABASE_URL`
   - `APP_PASSWORD` (la contraseña de acceso que elijas)
5. **Primer despliegue**: basta con un `git push`. Vercel ejecuta `npm run
build` (que incluye `prisma generate`).
6. **Crear tablas en producción**:
   ```bash
   DATABASE_URL="<cadena>" npx prisma migrate deploy
   DATABASE_URL="<cadena>" npm run db:seed   # a partir de la fase 3
   ```
7. Abre la URL del despliegue y entra con `APP_PASSWORD`.

## Convenciones

- Commits en inglés, pequeños y descriptivos.
- TypeScript estricto, sin `any`.
- Validación con `zod` en todas las rutas API.
- Sin emojis en código ni mensajes de commit.
