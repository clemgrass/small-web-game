# Avance

## Estado
- Las tareas son las issues #1 a #11 de GitHub, en orden.
- Publicado en https://paintbox.pages.dev (Cloudflare Pages, proyecto `paintbox`).
  Cada rama tiene su preview en `<rama>.paintbox.pages.dev`.
- Tarea en curso: #3, el deploy (rama `chore/deploy`). Verificado; falta el PR.
- Próximo paso concreto: #4, la grilla. Partir por el HTML, el CSS y el arranque,
  y anotar el peso estimado de cada pieza antes de escribirla.

## Peso
El medido de cada parte es la diferencia del total al agregarla (`npm run size`).

| Parte | Est. min | Est. zip | Medido min | Medido zip |
|---|---|---|---|---|
| Piso: HTML vacío | 97 | 210 | 97 | 199 |
| HTML, CSS y arranque | 500 | 300 | | |
| Link: lector, compilador, descompilador y validación | ~~800~~ 1.200 | ~~450~~ 700 | 1.222* | 711* |
| Grilla: dibujo, pintar, acertar o errar, zoom | 1.800 | 900 | | |
| Sonido: nota, síntesis y error | 600 | 350 | | |
| Caja de música | 300 | 180 | | |
| Menú, tutorial, desbloqueo e íconos | 900 | 450 | | |
| Avance: navegador y link de guardar | 300 | 180 | | |
| Editor | 1.800 | 900 | | |
| Niveles: tutorial y avatar compilado | 750 | 600 | | |
| **Total** | **~8.150** | **~4.550** | | |

El zip total comprime mejor que la suma de las partes. Los encabezados del zip
cuestan unos 100 B fijos.

\* Medido con `src/link.js` solo (terser y gzip -9), con las palabras `export`.
El build borra lo que nadie llama, así que la diferencia real del total se mide
en #4, cuando el juego use el link. Se reestimó con aprobación del autor: la
validación y el lector compilado pesan más de lo calculado. Quitar los comentarios
no cambia nada: terser ya los borra (mismo sha1 del minificado).

## Hecho
- 2026-11-29: concepto cerrado. Se aprueba el piso: Cloudflare Pages, repo público
  y tareas como issues de GitHub.
- 2026-11-29: #2, el link. `parse`, `compile` y `decompile` en `src/link.js`, con
  12 tests (vector a mano, peor caso, todos los largos cortados).
- 2026-11-29: #3, el deploy. Cloudflare Pages conectado al repo; producción y
  preview idénticos byte a byte a `dist/index.html`. Node fijado en 22.23.4.
