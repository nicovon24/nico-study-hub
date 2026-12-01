# Nico Study Hub

**Producción: https://nico-study-hub.vercel.app**

AWS e Interviews están disponibles para estudio. Claude se muestra como **In progress**; su catálogo se conserva para habilitarlo más adelante. Las sesiones incluyen vista compacta y pantalla completa, con interfaz específica para examen.

Plataforma personal de estudio: AWS, Claude y entrevistas. Next.js App Router, TypeScript, Tailwind, Prisma, Neon y Recharts. [Roadmap](docs/TASKS.md).

## Local
Node 24.11+ LTS o Node 26, npm. Usar una rama Neon de desarrollo.
```sh
npm ci
cp .env.example .env # solo si no existe
# Completar DATABASE_URL y DATABASE_URL_UNPOOLED de development
npm run prisma:generate
npx prisma migrate deploy
npm run dev
```
Abrir http://localhost:3000: acceso directo al dashboard. La cookie automática identifica el historial del navegador; si se borra o se cambia de dispositivo se inicia otro historial. No hay login.

## Catálogo
```sh
python3 scripts/import-banks.py --source ~/Downloads
npx tsx scripts/sync-catalog.ts development
```
Los 3.200 IDs legados (3.350 variantes) se guardan en JSON privado con manifiesto SHA-256 y réplica versionada en Neon para Vercel. Las 45 preguntas abiertas se conservan como tarjetas sin puntuación; 25 preguntas originales adicionales viven en content/. Los 150 ítems ES son variantes históricas.

## Verificación
```sh
npm run prisma:validate
npm run prisma:generate
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```
Pruebas con Neon requieren STUDY_DB_ENV=development. En CI sin DB se omiten las integraciones reales. Nunca usar producción para tests.

## Privacidad y despliegue
Repositorio público; los archivos de preguntas privados, .env y datos personales están excluidos de Git/Vercel. La web pública permite estudiar sin login, pero el historial permanece aislado por cookie. No compartir la cookie ni poner credenciales en el navegador. Migraciones directas mediante Prisma, verificadas primero en development. Vercel utiliza DATABASE_URL pooled. El script de publicación de catálogos exige destino explícito y archivo .env.deploy separado para production.
