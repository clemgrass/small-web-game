# Avance

## Estado
- Las tareas son las issues #1 a #11 de GitHub, en orden.
- #1, el piso: PR #12 abierto, falta el merge.
- Tarea en curso: #2, el link (rama `feat/link`, sale de `chore/piso`). Hecho y con
  12 tests en verde; falta la aprobación del PR.
- Próximo paso concreto: #3, conectar el repo a Cloudflare Pages (build
  `npm run build`, salida `dist`) y ver el preview de un PR.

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
