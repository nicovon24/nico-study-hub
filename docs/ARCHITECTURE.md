# Arquitectura propuesta
Estado: implementado, desplegado y verificado en producción.

## Infraestructura verificada
- GitHub nicovon24/nico-study-hub: remoto correcto, público, main publicada. No publicar bancos, notas, identidad ni secretos. El propietario decidió mantenerlo público; no publicar material privado.
- Vercel: proyecto existente prj_wkPVzjWK0vxtCXBAPXxtb9rwB2bt, Next.js, runtime configurado 26.x, URL pública nico-study-hub.vercel.app; protección Vercel existente preservada. CLI autenticada, proyecto vinculado al repositorio correcto, DATABASE_URL producción sensible verificada por metadatos.
- Neon: misty-rain-69477194, aws-us-east-1, PostgreSQL 18, branch production (br-spring-pond-bc5tvvv8) ready/default, DB studyhub confirmada, rama development creada (br-curly-king-bcetzsd0); migraciones aplicadas primero en development y luego en production vacío.
- Local: repositorio implementado; Git, gh, npm 11.17, Node 26.5, Vercel CLI, OpenSpec y playwright-cli disponibles. OpenSpec inicializado con skills globales. Seleccionar Node LTS compatible y alinear local/CI/Vercel en setup; fijar versiones y lockfile.
- Fuentes HTML encontradas en Downloads, no copiadas al repo. Notion accesible y consultado.
- Gate: confirmar exclusión de material privado, integración Git de Vercel y entorno de desarrollo antes de incorporar datos o desplegar.

## Diseño
Browser (React/Tailwind/shadcn si aporta)
  -> Next App Router (Server Components para lecturas; cliente para formularios, timer y quiz)
  -> server actions/route handlers (validación de entrada, identidad de navegador/autorización por propietario)
  -> features/quiz, progress, analytics (funciones puras + servicios pequeños)
     -> catálogo JSON server-only (versionado, validado)
     -> Prisma -> Neon PostgreSQL

Monolito modular; no backend independiente, Redis, Kubernetes, NestJS ni servicios extra. Recharts únicamente en componentes cliente de gráficos. SVG estático accesible para diagramas; no HTML legacy insertado ni código de preguntas ejecutado. PDF vía página imprimible autenticada. No plugins de IA/audio en MVP.
Rutas: /dashboard, /aws, /claude, /interviews, /history, /analytics; /study/[sessionId], /history/[sessionId], /login.
Estructura mínima: src/app, src/components, src/features/{quiz,progress,analytics}, src/lib (db/auth), questions/{aws,claude,interviews}, prisma/migrations, tests, docs. legacy/ solo copia local ignorada si se necesita.

## Decisiones
- Acceso directo mediante cookie aleatoria de navegador y hash del identificador en Prisma; sesión con cookie segura HttpOnly SameSite, expiración, CSRF según biblioteca. Validar identidad y propiedad en cada lectura/mutación. Sin inscripción pública. No confiar en Vercel SSO como única autorización. Elegir versión compatible en setup.
- Prisma obligatorio; cliente server-only, runtime Node, conexión pooled DATABASE_URL en ejecución y conexión directa separada para Prisma Migrate, nunca prefijo NEXT_PUBLIC. No loguear valores, answers privadas ni tokens.
- Catálogo JSON no va a public/ ni se importa desde cliente; DTO mínimo sin respuestas/explicaciones antes de corrección. Revalidar ID/version/opciones y ownership en servidor. Código se muestra como texto; sanitizar cualquier markdown/diagramas.
- Sesión guarda lista ordenada y versiones, orden de opciones, borradores y deadline. Recargas no cambian selección. Práctica confirma por pregunta; examen finaliza atómicamente. Idempotencia por sesión/pregunta, unique constraint y transacción para intentos/progreso.
- Validación exacta de conjuntos para múltiples; puntuación binaria 0/1, no copiar escalas oficiales. Preguntas omitidas 0 en examen, no cuentan respondidas. No aceptar score/usuario/feedback del navegador.
- Analytics consulta intentos del navegador, no precomputar tablas de agregados ahora; QuestionProgress es proyección reconstruible.
- No agregar tabla Question: JSON es fuente canónica, referencias estables y snapshot del enunciado/opciones para revisiones históricas.
- Despliegue: conectar solo repo indicado al proyecto existente si falta, configurar rama principal; local/preview conectan exclusivamente a rama dev Neon del mismo proyecto. Migrar con Prisma Migrate en rama dev y validar antes de deploy producción; aplicar migraciones revisadas explícitamente, nunca migrate reset o db push en producción. Mantener backups/recovery y plan de rollback compatible antes de cambios destructivos.

## Decisión vigente: acceso directo
El usuario pidió no tener autenticación de aplicación. La URL pública sirve el dashboard; la identidad anónima se genera automáticamente y aísla registros por navegador. No hay sincronización entre navegadores. La protección existente de Vercel se conserva donde aplica.

CatalogArtifact replica JSON privado versionado para despliegue desde el repositorio público; manifiesto SHA-256. Los enlaces privados Notion no se muestran en el sitio público.

## Red Bird Lab — rama experimental
La ruta App Router `/architecture-game` es la entrada a los 90 escenarios educativos AWS/System Design (más tutorial y ejemplo Claude). El tablero HTML existente se conserva aislado mediante un iframe same-origin; los assets son generados desde `docs/prototypes/red-bird` con una lista explícita en `scripts/prepare-red-bird.mjs`, sin preguntas privadas, código de pruebas ni datos del entorno. El estado de juego y borradores siguen siendo locales al navegador, con exportación/importación manual para migrar de origen. No se persiste nada de este módulo en Prisma ni se alteran sus modelos; seguimiento integrado de analytics y una reescritura React son incrementos futuros. No desplegar esta rama sin autorización.

La expansión experimental V2.1 añade 30 desafíos AWS avanzados (120 misiones totales). `advanced-aws.js` define zonas, candidatos válidos por rol, presupuesto y eventos declarativos evaluados por funciones puras. `game.js` conserva el prefijo de eventos superados, revalidado tras cada edición y al recuperar el avance. No se cambia la persistencia de la aplicación ni se instrumentan servicios reales.
