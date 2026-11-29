# Avance

## Estado
- Las tareas son las issues #1 a #11 de GitHub, en orden.
- Publicado en https://paintbox.pages.dev (Cloudflare Pages, proyecto `paintbox`).
  Cada rama tiene su preview en `<rama>.paintbox.pages.dev`.
- Tarea en curso: #4, la grilla (rama `feat/grilla`). Probada en el PC; falta la
  prueba del autor en su teléfono con el preview.
- Próximo paso concreto: según lo que salga en el teléfono, ajustar los gestos
  (`HOLD`, `SLOP`, `touch-action` en iOS) y abrir el PR de #4.

## Peso
El medido de cada parte es la diferencia del total al agregarla (`npm run size`).

| Parte | Est. min | Est. zip | Medido min | Medido zip |
|---|---|---|---|---|
| Piso: HTML vacío | 97 | 210 | 97 | 199 |
| Link: lector, compilador, descompilador y validación | ~~800~~ 1.200 | ~~450~~ 700 | 1.222* | 711* |
| ↳ `parse`, lo único del link que usa el juego hasta #8 | | | 791 | ~500 |
| Grilla con HTML, CSS y arranque (#4) | ~~2.300~~ 2.560 | ~~1.200~~ 1.460 | ~3.060 | ~1.630 |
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

#4 se pasó por dos razones. La primera: los nombres del canvas y de los eventos
(`fillStyle`, `clientX`, `pointerId`), que terser no puede acortar. La segunda: el modelo
de gestos que pidió el autor (tocar pinta, arrastrar mueve, mantener y arrastrar pinta),
unos +250 B. La apretada (ayudantes `xy` y `clamp`, `Math` en nombres locales,
densidad de píxeles calculada una vez) recuperó ~100 B. Se descartó `mangle.properties`:
solo ganaría ~100 B, porque las propiedades del juego ya son cortas.

Total medido al cerrar #4: 3.948 B sin comprimir, 2.325 B zip.

## Hecho
- 2026-11-29: concepto cerrado. Se aprueba el piso: Cloudflare Pages, repo público
  y tareas como issues de GitHub.
- 2026-11-29: #2, el link. `parse`, `compile` y `decompile` en `src/link.js`, con
  12 tests (vector a mano, peor caso, todos los largos cortados).
- 2026-11-29: #3, el deploy. Cloudflare Pages conectado al repo; producción y
  preview idénticos byte a byte a `dist/index.html`. Node fijado en 22.23.4.
- 2026-11-29: #4, la grilla. Canvas con números, pintar, acertar y errar, gestos
  (tocar, arrastrar, mantener, pellizcar), rueda y Ctrl+rueda, link roto. Regla de
  pintar con 6 tests.
