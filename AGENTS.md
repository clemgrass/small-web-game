# AGENTS.md

Juego web de pintar por números en pixel art, entero en 13.312 bytes (zip).
El concepto está en `CONCEPTO.md` y está cerrado. Si ves una mejora grande,
detente y explica sus beneficios, costos y desventajas.

## Cómo trabajamos
- Hablas en español de Chile, tuteando, nunca con voseo. Oraciones cortas, lo importante primero.
- En inglés: la interfaz, el código, los comentarios y `docs/`.
  En español: CONCEPTO.md, AVANCE.md, este archivo, las issues y los PRs.
- El README va en español (`README.md`), con su traducción en `README.en.md`, enlazadas
  arriba (`[English]` y `[Español]`). Si cambia uno, se cambia el otro.
- Las tareas son issues de GitHub y se hacen en orden, una a la vez. Cada una va
  en su rama y su PR, que la cierra con `Closes #N`.
- Mientras desarrollas, muestras el código que vas escribiendo. Es chico y el autor lo quiere ver.
- Al terminar una tarea, muestras la evidencia (el comando y su salida, y capturas
  del navegador) y esperas la aprobación. Aprobar el plan no aprueba el código.
- Las dudas menores las decides tú y las cuentas. Las grandes las preguntas con una recomendación.
- Editas con las herramientas de edición, no con scripts de shell.
- Instalar lo hace el autor. Le das el comando con `!` adelante y la versión exacta
  (`--save-exact`), verificada en la documentación oficial y con 7 días o más de publicada.
- Git: nunca trabajas en `main`. Usas Conventional Commits, con el tipo en inglés
  y la descripción en español (`feat: agrega el lector del link`). El push va al
  final de la tarea, después de verificar. Antes de crear un PR o una issue,
  muestras el título y el cuerpo.
- Mantienes `AVANCE.md` al día: el estado, el peso por parte y el próximo paso concreto.

## El peso manda
- El techo es un zip de 13.312 B o menos. `npm run size` mide el juego sin comprimir
  y el zip, y falla si el zip pasa el techo.
- Se minimizan las dos cifras. Cuando chocan, gana la cifra sin comprimir.
- Antes de escribir una parte, anotas su peso estimado en AVANCE.md. Después anotas
  el medido, como la diferencia del total. Si se pasa, avisas antes de seguir.
- El juego no tiene dependencias. Cada herramienta de build se justifica en una línea (abajo).
- La lógica pura se hace con TDD y se prueba con `npm test` (`node --test`): las dos formas
  del link, el compilador, el descompilador y la nota de cada celda. El dibujo en
  pantalla no se testea: se prueba en el navegador.

## Lo que el código no dice
- El piso son los navegadores con ES2015 y Pointer Events (~iOS 13, Chrome 2017).
  No se usa `?.`, `??`, spread de objetos, `replaceAll` ni `.at()`. Un solo manejador
  de pointer events sirve para toque, mouse y arrastre.
- Nada externo: ni fuentes, ni imágenes, ni audio, ni requests. Todo va en un solo `index.html`.
- `src/*.js` son módulos ES solo para que los tests puedan importarlos. El build quita
  `import`/`export`, concatena los archivos en el orden de `ORDER` en `scripts/build.js`
  y minifica. Por eso los nombres de primer nivel no se pueden repetir entre archivos,
  y no se usa `export default`. El build revisa que ningún nombre se repita.
- El build cambia `const` por `let` antes de minificar (ahorra ~126 B). Por eso ningún
  string, template ni regex del juego puede contener la palabra `const`: el build se
  detiene si pasa.
- El formato del link está en `docs/link.md`. Si cambia, se rompen los links ya compartidos.
- Anti-metas: resaltar las celdas del color elegido, perder el avance sin aviso y
  mostrar un link cortado como si fuera un dibujo válido.

## Herramientas
- Node.js: corre el build y los tests con su test runner, sin librerías de test.
  `.node-version` fija la versión del build en Cloudflare (la que trae su imagen v3).
- terser 5.51.4: minifica el JS. Es la única dependencia de desarrollo.
- zip (Info-ZIP): arma el zip que se mide, igual que en la js13k.
- Cloudflare Pages: publica `dist/` con cada push a `main` y crea un preview por PR.
