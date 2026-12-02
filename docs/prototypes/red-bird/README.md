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
