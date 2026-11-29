# Avance

## Estado
- Las tareas son las issues #1 a #11 de GitHub, en orden.
- Publicado en https://paintbox.pages.dev (Cloudflare Pages, proyecto `paintbox`).
  Cada rama tiene su preview en `<rama>.paintbox.pages.dev`.
- Tarea en curso: #4, la grilla (rama `feat/grilla`). Probada en el PC y en el
  teléfono del autor; falta su visto bueno del modelo "un toque, una celda" y el PR.
- Próximo paso concreto: #5, el sonido. Escribir los tests de `nota(color, fila,
  columna)` antes que la función.

## Peso
El medido de cada parte es la diferencia del total al agregarla (`npm run size`).

| Parte | Est. min | Est. zip | Medido min | Medido zip |
|---|---|---|---|---|
| Piso: HTML vacío | 97 | 210 | 97 | 199 |
| Link: lector, compilador, descompilador y validación | ~~800~~ 1.200 | ~~450~~ 700 | 1.222* | 711* |
| ↳ `parse`, lo único del link que usa el juego hasta #8 | | | 791 | ~500 |
| Grilla con HTML, CSS y arranque (#4) | ~~2.300~~ 2.560 | ~~1.200~~ 1.460 | ~2.735 | ~1.445 |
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

#4 quedó +175 B sin comprimir sobre lo estimado, por los nombres del canvas y de los
eventos (`fillStyle`, `clientX`, `pointerId`), que terser no puede acortar. El zip calza.
La apretada (ayudantes `xy` y `clamp`, `Math` en nombres locales, densidad de píxeles
calculada una vez) recuperó ~100 B. Se descartó `mangle.properties`: solo ganaría
~100 B, porque las propiedades del juego ya son cortas.

Decisión del autor al probar en su teléfono: se quitó pintar arrastrando. Cada toque
o clic pinta una celda (una decisión, una nota) y arrastrar mueve el dibujo. Eso
borró el arrastre con relleno y "mantener y arrastrar": −325 B sin comprimir.

Total medido al cerrar #4: 3.623 B sin comprimir, 2.144 B zip.

## Hecho
- 2026-11-29: concepto cerrado. Se aprueba el piso: Cloudflare Pages, repo público
  y tareas como issues de GitHub.
- 2026-11-29: #2, el link. `parse`, `compile` y `decompile` en `src/link.js`, con
  12 tests (vector a mano, peor caso, todos los largos cortados).
- 2026-11-29: #3, el deploy. Cloudflare Pages conectado al repo; producción y
  preview idénticos byte a byte a `dist/index.html`. Node fijado en 22.23.4.
- 2026-11-29: #4, la grilla. Canvas con números, pintar, acertar y errar, gestos
  (tocar pinta una celda, arrastrar mueve, pellizcar hace zoom), rueda y Ctrl+rueda,
  link roto. Regla de pintar con 6 tests. CONCEPTO.md anota el cambio del autor.
