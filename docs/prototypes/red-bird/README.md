# Red Bird Lab — V1.0 experimental

Simulador HTML/CSS/JS independiente con Three.js, persistencia local y reglas deterministas. No usa AWS real ni servicios externos. Servir esta carpeta mediante npm; no modifica la aplicación de producción. Los apartados V.01–V.06 documentan iteraciones previas.

## Diagnóstico
Nico Study Hub usa Next.js App Router, Tailwind, identidad de navegador y navegación común; el tema y el shell son reutilizables en la futura integración. Prisma User es la identidad reutilizable; QuestionAttempt/QuestionProgress son específicos de preguntas y no deben almacenar partidas. Futuro GameAttempt asociado a User; catálogo y reglas versionados, progreso por conceptos derivado del historial. No migraciones en esta prueba.

## Dirección visual
Consola de operaciones de juego 2D, navy, rojo, dorado, azul hielo; cartas por familias, tablero de arquitectura y copiloto Red original de silueta heráldica (ave roja, pico dorado, cola de plumas). El tablero manda, el panel tutor explica, la mano de cartas permite reparar. La interacción distintiva es el vuelo de Red hacia el nodo afectado durante un evento simulado. La interfaz escala a móvil y ofrece tema claro y oscuro.

## Referencias conceptuales
- https://systemdesignatlas.dev/ — nodos explicativos y simulaciones de conceptos.
- https://aws.amazon.com/blogs/training-and-certification/introducing-the-new-aws-cloud-quest-ai-powered-practice-hands-on-building-and-a-path-to-official-aws-badges/ — misiones ligadas a requisitos.
- https://reactflow.dev/ — edición gráfica mediante nodos y conexiones.
- Fotos suministradas: cartas de servicios, tablero en capas y ave temática, sin copiar recursos.

## Aceptación de la prueba visual
Cambiar entre AWS, System Design y Claude; aprender y practicar entrevista; añadir cartas y seleccionar dos nodos para conectar, quitar nodos; comprobar presupuesto y requisitos con resultados de demostración reproducibles; ver evento de fallo simulado y estados de Red; reintentar y alternar tema/pantalla completa. Todas las cifras son unidades ficticias. No se ejecutan operaciones contra AWS ni herramientas reales.

## Backlog posterior
Cerrar dirección visual con Nico; motor TypeScript puro y pruebas; importar escenarios declarativos; ampliar catálogo original y estados de Red; integrar ruta/navegación; persistencia mediante Prisma en desarrollo Neon; conectar Learn/Play/Interview por conceptId. No merge ni despliegue sin aprobación.

## Verificación
Playwright CLI: escenario inicial AWS falla; añadir segunda EC2 y conexiones ALB/RDS resuelve la misión; Redis resuelve System Design; interponer aprobación y eliminar enlace directo resuelve Claude. El borrador de entrevista se conserva al alternar modos en la misma página. Escritorio 1440×900 y móvil 390×844 sin desbordamiento horizontal. Tema claro/oscuro probado. Este prototipo usa reglas simplificadas, no modelos de rendimiento reales; no simula latencias, temporización de escalado ni comportamiento completo de servicios.

## V.02 — Isometric Lab
Miniaturas vectoriales con caras isométricas y terreno proyectado; no son modelos WebGL. Red tiene movimiento de patrulla, inspección al seleccionar un componente, vuelo hacia eventos y estados de alerta/celebración. La simulación muestra rutas en movimiento y conexiones caídas en rojo. Modo claro/oscuro y movimiento reducido conservados. No requiere paquetes ni activos de terceros; futura fase 3D real puede usar Three.js/React Three Fiber y modelos GLTF riggeados originales, manteniendo el motor del juego desacoplado.

Verificación de regresión V.02: AWS fallo inicial y reparación, System Design con Redis, Claude con aprobación interpuesta; Learn/Interview, 390×844 sin scroll horizontal, consola sin errores.

## V.03 — Card Academy
Tutorial inicial de cuatro pasos (seleccionar EC2, colocar en casillero, conectar usuarios, simular). El siguiente desafío abre desde el resultado. Los mundos avanzados siguen disponibles directamente. Cartas verticales con categorías inspiradas en AWS, coste, miniatura original y descripción. Slots estables: vacíos, disponibles, ocupados/reemplazables y en fallo. Seleccionar y tocar un slot o arrastrar una carta; reemplazar conserva enlaces y descuenta solo la diferencia de energía. Las líneas discontinuas son sugerencias, las sólidas representan conexiones creadas. Quitar un nodo elimina sus enlaces. No se usa infraestructura real.

Validación: `node --test docs/prototypes/red-bird/tests/slots.test.cjs` (2/2). Playwright: tutorial completo y transición, los tres desafíos resueltos, sustitución y arrastre, estado de error AWS, 1440×900 con mano visible y 390×844 sin desbordamiento horizontal. Consola sin errores. Reglas siguen siendo de demostración.

## V.04 — Simulator (actual)
Primero se realizó una revisión independiente en dos ejes; ver [REVIEW.md](REVIEW.md). Ahora el tutorial confirma cada etapa con Next, los slots validan rol y presupuesto, el reemplazo exige confirmación, las conexiones se crean/retiran en modos independientes y los rechazos explican la causa. Las partidas se conservan al cambiar de mundo durante la misma visita y se puede reiniciar expresamente. La simulación comprueba rutas y supervivencia; pruebas negativas cubren los tres falsos positivos observados.

El laboratorio cuenta con una escena WebGL real mediante Three.js, geometrías procedurales originales y dos ángulos de cámara. La vista Mapa sigue siendo un editor accesible independiente del renderizador; si WebGL no está disponible se conserva el tablero isométrico SVG. Red sigue siendo una mascota vectorial animada, no un modelo GLTF riggeado. Este es un simulador de juguete, no una reproducción de AWS.

### Ejecutar
```sh
cd docs/prototypes/red-bird
npm ci
npm run serve
```
Abrir http://127.0.0.1:8765. Las dependencias están aisladas de la app Next.js. Tests del prototipo: `npm test` desde su carpeta (5/5). Lint y typecheck de la app: correctos. Verificación Playwright: tutorial con Next y arrastre, colocación incompatible, confirmación/cancelación de reemplazo, conexión, simulación, cambio de mundo y cámara, vista mapa; sin errores de consola. No se hizo merge, push, despliegue ni cambio de base de datos.

### V.04 — Ajuste de viewport
Play ocupa el viewport dinámico (100dvh): el tablero usa el espacio libre, y la mano completa permanece visible. En tablets y móviles, objetivos, Red y eventos se abren con Red / Info; en horizontal de poca altura las cartas quedan al costado. Learn e Interview mantienen desplazamiento normal. Playwright verificó 1440×900, 1366×768, 1024×768, 768×1024, 390×844, 360×640, 320×568 y 844×390; tutorial por clic, reto AWS, panel de información, y retorno desde Learn. Lint, typecheck y 5 pruebas del motor correctos.

## V.05 — Guided Lab
Orientación de laboratorio de escenarios (inspiración conceptual AWS SimuLearn, interfaz original). El grafo muestra únicamente enlaces existentes y la vista previa del enlace que el estudiante está creando; el tutorial guía su primer enlace. Los tipos se definen en un catálogo común con dirección, semántica y explicación, no mediante sugerencias basadas en índices de casilleros. En AWS se requiere entrada por ALB para el escenario de disponibilidad; la ruta EC2 → RDS representa SQL y EC2 → ElastiCache lectura/escritura de cache. En System Design se distingue acceso a PostgreSQL, Redis y publicación a cola; en Claude se modela la acción del host y la ruta sin aprobación es una advertencia del escenario, no una ejecución real. Las flechas indican dirección de solicitud/dependencia, no todos los paquetes ni la respuesta.

Crear/Quitar enlace: origen, destino compatible, vista previa y confirmación explícita. Se muestran solo controles de la acción actual. En Red / Info se pueden consultar enlaces activos y sus explicaciones. Comprobado con seis tests del motor (incluye RED/GREEN de semántica de enlaces), tutorial y tres desafíos en Playwright, cancelación, vista previa y resolución AWS en 320×568 y 390×844; tablero y mano se mantienen visibles. Lint y TypeScript correctos.

## V.06 — Laboratorio preconectado (actual)
Se reemplaza la edición manual del grafo por planos declarativos por misión. Cada plano establece servicios, espacios requeridos/opcionales y relaciones; el motor puro deriva las conexiones activas solo con endpoints compatibles. Retirar un servicio deja sus rutas pendientes, sin perder el plano. Se eliminan Crear/Quitar enlace y confirmación de enlaces. Tutorial de tres etapas: elegir, colocar, validar, con Next explícito. AWS requiere una EC2 adicional, System Design Redis, y Claude el paso de aprobación: el flujo hacia la herramienta no tiene atajo directo en el plano.

UI de laboratorio: Brief del cliente, flujo Caso/Construcción/Validación, contador de servicios requeridos, plano interactivo 3D/Mapa, catálogo inferior, CTA Validar solución y Red como guía. Las rutas pendientes requeridas son discontinuas doradas; las opcionales grises. El tablero y cartas se conservan en viewport.

Verificado: RED/GREEN de dos pruebas nuevas del plano (8/8 total), los cuatro recorridos completos por Playwright, fallos de misiones incompletas y éxito al colocar el servicio correcto sin crear enlaces; retiro de una instancia vuelve a emitir sus dos rutas pendientes. Ocho viewports entre 320×568 y 1440×900, consola sin errores, lint y typecheck correctos. Sin despliegue ni cambios de datos.

### V.06 — Corrección de vista Mapa y resultado de resiliencia
Reproducido el caso: WebGL conservaba display block inline detrás del mapa y el contenido de las fichas excedía su altura. Mapa ahora oculta la escena 3D y la mascota superpuesta, dimensiona fichas según el espacio real y calcula conectores desde sus bordes. El resultado AWS muestra 80 → 40 unidades cuando se simula la caída; la validación no cambia porque el requisito es conservar servicio parcial. Botón Ver estado normal / Ver caída alterna la representación sin perder el resultado; el catálogo distingue Ya colocado y Sin energía. Verificados ambos estados, mapa en desktop/móvil/landscape, 8 tests, lint y typecheck.

## V1.0 — versión de estudio
- Tutorial con Next y Omitir; al reabrir se retoma la última misión pendiente. Las completadas se marcan en navegación y pueden repetirse.
- Modo desafío por defecto: cartas con nombre/coste, casilleros numerados, sin descripciones, categorías ni resaltado compatible hasta validar o pedir ayuda. El caso conserva los requisitos de negocio. Los errores de colocación no cambian el plano.
- Pistas en dos niveles (concepto y servicio recomendado); Learn es un repaso explícito, Interview conserva el borrador local.
- Tablero de ancho completo, mano visible y panel Caso/Red bajo demanda en todos los tamaños. Vista 3D real y mapa alternativo. Al aprobar AWS se muestra arquitectura sana por defecto; Ver caída conserva el resultado y permite revisar el incidente.
- Persistencia local versionada, sin cuentas ni base de datos. Validaciones se recalculan al restaurar; almacenamiento inválido se descarta sin ejecutar su contenido. La versión anterior no guardaba progreso al cerrar: Omitir tutorial permite continuar directamente. Borrar datos del navegador elimina ese avance.
- Cuatro escenarios: tutorial, AWS, System Design y Claude. Presupuestos ficticios, sin pretensión de medir capacidades reales de AWS.

### Inicio y pruebas
Desde la raíz:
```sh
cd docs/prototypes/red-bird
npm ci
npm run serve
```
Abrir http://127.0.0.1:8765. `npm test` ejecuta las pruebas puras; `npm run test:browser` usa Playwright del proyecto base y un servidor aislado en 8766 (requiere que el proyecto raíz tenga sus dependencias y Chromium instalados). En la app raíz: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

### Verificación de cierre
11 pruebas del prototipo, 3 recorridos Playwright automatizados (incluye tutorial, pistas, rechazo, navegación, persistencia, presupuesto, mapa, teclado, almacenamiento corrupto y nueve resoluciones), 7 tests de la app raíz, lint, typecheck y build correctos. Revisión visual Impeccable: 1366×768, 390×844 y tamaños intermedios; se corrigió el tamaño de la leyenda y la elevación del menú. La cuadrícula es un canvas técnico deliberado. No se hizo merge, push, despliegue ni cambio de base de datos.

Revisión independiente final: se corrigieron la recuperación de reintentos y las marcas de finalización sin snapshot válido; cubiertas con regresiones.

## V1.1 — AWS Architecture Campaign
30 ejercicios accesibles desde **AWS Cloud → Misión AWS**, seis grupos de cinco (Foundations, Scaling & Availability, Data & Storage, Serverless & Integration, Networking & Security, Real World Architecture). La misión 08 conserva el identificador `aws` y la partida de V1.0; las otras 29 usan identificadores `aws-01` … `aws-30`. El tutorial y los otros mundos continúan disponibles. Selección libre, avance secuencial, marcas de completado y borradores de entrevista independientes en el mismo almacenamiento local.

Cada ejercicio tiene caso, roles/requisitos, cartas distractoras, presupuesto, dependencias preconectadas, pistas en dos pasos, evento educativo, Learn con documentación oficial e Interview con pregunta de repaso. Build, Repair, Optimize, Resilience y Compare son orientaciones del caso, no motores separados: el desafío completa un plano esperado (no es un sandbox de arquitectura arbitraria). Las flechas pueden representar configuración, dependencia o tráfico, según su etiqueta. La prueba de tráfico y de caída de instancias muestra unidades ficticias; otros eventos explican el resultado de la arquitectura validada, no predicen el rendimiento real ni ejecutan AWS. Los casos comparativos enseñan cuándo elegir servicios alternativos, sin afirmar que exista una única arquitectura válida para toda situación real.

En pantallas estrechas la mano se desplaza horizontalmente dentro de su panel; el tablero queda visible. Se conservan las vistas 3D y Mapa, las pistas opcionales y el progreso de V1.0.

### Evidencia V1.1
- Motor y persistencia: 14 pruebas, con solución válida, eliminación individual de cada rol y cada conexión en los 29 planos nuevos, además de la misión 08 original. Escalado y fallo de AZ tienen resultados distintos.
- Playwright: 5 recorridos, uno completa las 30 misiones desde controles reales y verifica los 30 progresos tras recargar; los restantes comprueban rechazo de cartas, resultados incompletos, borradores separados, Learn, tutorial, otros mundos y tamaños de pantalla.
- Comprobación visual CLI en 1366×768, 390×844 y 320×568 del diagrama Black Friday; en la última resolución el tablero y la mano están dentro del viewport, con scroll solo en la mano.
- Los 30 enlaces oficiales responden HTTP 200 (incluidas redirecciones); verificación de conceptos clave con AWS Well-Architected, RDS y guías de integración. No equivale a una certificación oficial del contenido.
- Aplicación principal: 7 tests, lint, typecheck y build correctos.

## V1.2 — System Design
60 misiones agrupadas en diez mundos: Foundations, Scalability, Databases, Caching, Distributed Systems, Event-Driven Architecture, Architecture Patterns, Reliability & Performance, Real World Systems y Advanced System Design. Se mantiene el ID `system` para la misión 19 (cache-aside), y `sd-01` … `sd-60` para las otras 59. El mismo constructor declarativo y validador sirven ambas campañas; sin dependencias adicionales en el prototipo. Cada desafío tiene dependencias predefinidas, distractores, caso, pistas, lección, fuente técnica y pregunta de entrevista. Las métricas de tráfico y los fallos de instancia son unidades ficticias, y el resto de los eventos describe resultados educativos condicionados a la arquitectura validada.

Los 90 escenarios (30 AWS + 60 System Design), tutorial y ejemplo Claude siguen disponibles. El avance y las notas permanecen en localStorage. **Caso / Red → Exportar avance** genera un archivo local; **Importar avance** permite trasladarlo a otro origen o navegador, combinando los progresos y conservando borradores existentes. El archivo puede incluir notas privadas: no compartirlo ni subirlo al repositorio.

Verificación: 16 pruebas unitarias del motor y persistencia; 7 recorridos Playwright del prototipo, incluidos los 90 escenarios resueltos por interacción de navegador, persistencia de las marcas tras recargar y controles móviles. Se usaron referencias originales (RFC, PostgreSQL, Redis, Kafka, Raft, Azure Architecture Center, Google SRE, Builders' Library y artículos técnicos); no se copiaron diagramas de terceros.

## Integración Next.js experimental
Desde la raíz del repositorio, `npm run dev` o `npm run build && npm run start` preparan los assets públicos desde esta carpeta mediante `scripts/prepare-red-bird.mjs`. Abrir `/architecture-game` o el acceso Architecture Game del Dashboard. El juego está aislado en un iframe same-origin dentro de una página App Router a viewport completo para conservar su comportamiento y evitar conflictos con CSS/estado del quiz. No hay dos copias de código mantenidas a mano; solo se generan archivos públicos permitidos y los módulos de Three.js con su licencia. Nunca se copian pruebas, documentos, notas, preguntas privadas ni configuración del entorno. No se agregó una base de datos ni se cambió la identidad de estudio. Es una integración de la experiencia HTML, no una reescritura todavía en componentes React.

El cambio de puerto/origen genera almacenamiento independiente; exportar desde la versión HTML e importar en la nueva ruta para recuperar el avance. Verificación Next.js: página y navegación del Dashboard, ambas campañas, resolución de misión, persistencia, exportación/importación y viewport móvil mediante Playwright sobre build de producción local; lint, typecheck, 7 tests de app y build correctos. No se desplegó ni se hizo push.

### Navegación V1.2.1
El botón Anterior vuelve a la misión inmediatamente anterior de la campaña, restaurando su plano y resultado; el tutorial permite volver un paso. Next.js presenta un botón visible Volver al Dashboard. Claude queda oculto del selector de juego y del recorrido automático hasta que esté listo; sus datos locales previos se conservan, sin contabilizarlos en las misiones disponibles.

### Continuidad V1.2.2
Al volver a Architecture Game se restaura exactamente la última misión abierta, resuelta o en construcción, sin saltar al primer nivel pendiente. Cada campaña guarda además su última misión independiente. El selector marca las completadas y el encabezado muestra su contador; la exportación/importación conserva las nuevas referencias y las copias anteriores siguen siendo válidas. El encabezado externo usa los tokens y el botón secundario del Study Hub. Progreso local del navegador, sin cambios de Prisma/Neon.

## V2.1 — AWS Architect Campaign
60 AWS misiones (30 originales + 30 nuevas), 60 de System Design. Las nuevas misiones se organizan en seis grupos de cinco: Advanced Networking, Security & Identity, Containers & Compute, Data Engineering, Resilience & Disaster Recovery y Cost & Architecture. Los IDs originales se conservan; los nuevos son `aws-31` a `aws-60`. Cada caso incluye dificultad (Foundations, Associate, Advanced, Architect), orientación Build/Repair/Optimize/Chaos/Compare/Migration, diagramas por zonas y referencias oficiales.

Los diagramas avanzados dibujan límites lógicos de subredes, AZ, regiones, red híbrida, identidad, contenedores y etapas de procesamiento; el tablero adapta las posiciones para desktop y móvil. Las cartas siguen siendo neutrales al estudiar. En los casos avanzados, candidatos plausibles pueden ocupar un rol aunque no satisfagan todos los requisitos. Los ejercicios de reparación y migración arrancan con decisiones existentes; las alternativas válidas se aceptan cuando cumplen el caso. Las flechas de control/configuración se distinguen de las rutas de tráfico.

Cada evento se ejecuta de forma independiente mediante Probar evento. El motor calcula capacidad ficticia, accesibilidad de rutas sin nodos fallidos, decisiones de servicio y costo abstracto. Cambiar la arquitectura conserva solo el prefijo de eventos previamente superados que sigue siendo válido. Una misión se completa tras superar toda la secuencia; la etapa se guarda junto al plano y se revalida al recuperar. Black Friday Architect exige escalado de tareas tras un ciclo de calentamiento, capacidad restante después del fallo de AZ y reducir lecturas SQL mediante caché dentro del presupuesto de energía. Las cifras no representan precios, SLA, latencia ni límites reales de AWS. No hay llamadas a AWS ni ejecución de fallos reales.

Verificación técnica: referencias oficiales comprobadas, 24 pruebas unitarias (incluye soluciones y fallos en las 60 misiones, alternativas, costo, capacidad, layout y presión SQL), recorridos browser de AWS y Systems Design, pruebas Next.js. Se mantiene el almacenamiento local y la integración App Router; el avance de las versiones anteriores no se elimina.

Los casos de optimización incluyen espacios opcionales: un servicio adicional puede aportar una capacidad real pero no ser necesario para el requisito ficticio; se verifica el presupuesto objetivo y no se otorga una ventaja por colocar más cartas.

Cierre de verificación: 9/9 recorridos de la suite completa (resolución de las 60 AWS y las 60 System Design); repetición final de AWS 4/4 y regresión focal 2/2 después de ajustar casos opcionales, diagramas y controles. Next.js 3/3, 7/7 tests de la app, lint, typecheck, build y OpenSpec correctos. Comprobación visual CLI del tablero más complejo en 1366×768, 768×1024, 390×844, 320×568 y 844×390; la mano se desplaza dentro de su panel cuando no cabe completa.
