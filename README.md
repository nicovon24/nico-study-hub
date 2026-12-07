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
Los bancos legados se guardan en JSON privado con manifiesto SHA-256 y réplica versionada en Neon para Vercel. Las preguntas originales de entrevistas viven en `content/`.

### Inventario de preguntas

**Corte: 7 de diciembre de 2026 — catálogo local y de producción, ampliación CLF publicada.**

| Módulo / certificación | IDs únicos | Inglés (EN) | Español (ES) | Estado |
|---|---:|---:|---:|---|
| AWS Cloud Practitioner (CLF-C02) | 3.000 | 3.000 | 150 | Disponible |
| AWS Solutions Architect Associate (SAA-C03) | 1.000 | 1.000 | 0 | Disponible |
| AWS AI Practitioner (AIF-C01) | 1.000 | 1.000 | 0 | Disponible |
| Claude (banco compartido) | 120 | 120 | 0 | In progress |
| Technical Interviews | 105 | 105 | 0 | Disponible |
| **Total** | **5.225** | **5.225** | **150** | |

- **5.375 registros** contando variantes de idioma; las 150 traducciones ES de CLF no son preguntas nuevas.
- **5.180 preguntas objetivas** (5.060 en módulos habilitados) y **45 tarjetas abiertas** de entrevistas sin puntuación.
- Claude comparte preguntas entre Developer (120) y Architect (92); no se suman ambos perfiles.
- Interviews incluye 80 IDs legados y 25 originales; 60 son preguntas objetivas.
- Las misiones y diagramas de Architecture Game no se incluyen en este conteo.

### Ampliación Cloud Practitioner (CLF-C02)

Objetivo aprobado: **3.000 IDs únicos en inglés**, sumando 2.000 preguntas originales. SAA y AIF se mantienen sin cambios.

| Dominio | Peso oficial | Actual EN | Nuevas pendientes | Objetivo EN |
|---|---:|---:|---:|---:|
| Cloud Concepts | 24% | 720 | 0 | 720 |
| Security and Compliance | 30% | 900 | 0 | 900 |
| Cloud Technology and Services | 34% | 1.020 | 0 | 1.020 |
| Billing, Pricing and Support | 12% | 360 | 0 | 360 |
| **Total** | **100%** | **3.000** | **0** | **3.000** |

**Progreso: 3.000 / 3.000 (100%).** Se incorporaron 2.000 preguntas originales de estudio en ocho lotes de 250, equilibrados por dominio. De las nuevas, 1.619 son de respuesta única y 381 de respuesta múltiple. Incluyen 505 preguntas redactadas individualmente y 1.495 ejercicios compuestos de pares de requisitos; no representan 2.000 conceptos independientes. Las familias de escenarios ayudan a evitar repetir variantes cercanas en una sesión de examen. Validación estructural y revisión técnica por muestreo; no se ha certificado la unicidad semántica exhaustiva ni equivalencia con el examen oficial.

Los archivos de trabajo privados están en `questions/expansions/clf-c02/`: JSON por entregable, ocho archivos de 250 en `lots/`, manifiesto con SHA-256 y `questions-readable.md` para lectura. El catálogo consolidado es `questions/aws.json`. Validar con `python3 scripts/merge-clf-batches.py`; anexar con `--apply` después de revisar el lote. Catálogo sincronizado y comprobado en producción el 7 de diciembre de 2026.

Referencia: [guía oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html).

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
