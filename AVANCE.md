# Avance

## Estado
- Las tareas son las issues #1 a #11 de GitHub, en orden.
- Publicado en https://paintbox.pages.dev (Cloudflare Pages, proyecto `paintbox`).
  Cada rama tiene su preview en `<rama>.paintbox.pages.dev`.
- Hechas con merge: #1 a #9.
- Hechas con merge: #1 a #10 y la limpieza. #11 documentada en la rama `docs/peor-caso`.
- Con #11 cerrada, la v1 está completa: 9.220 B sin comprimir, 4.836 B zip (36,3 %).
- #24: el juego se llama **Paintbox** (el repo sigue `small-web-game`). README en español
  con `README.en.md`, GIF en `docs/media/` y licencia MIT. Al cerrarla: tag `v1.0.0`,
  Release con el zip y la página https://cgrassdev.itch.io/paintbox (sin el juego
  embebido: el juego depende del link, así que itch enlaza a la web y ofrece el zip).
- Próximo paso concreto: lo que el autor decida para después de la v1 (por ejemplo,
  la galería de dibujos en el README).

## Peso
El medido de cada parte es la diferencia del total al agregarla (`npm run size`).

| Parte | Est. min | Est. zip | Medido min | Medido zip |
|---|---|---|---|---|
| Piso: HTML vacío | 97 | 210 | 97 | 199 |
| Link: lector, compilador, descompilador y validación | ~~800~~ 1.200 | ~~450~~ 700 | 1.222* | 711* |
| ↳ `parse`, lo único del link que usa el juego hasta #8 | | | 791 | ~500 |
| Grilla con HTML, CSS y arranque (#4) | ~~2.300~~ 2.560 | ~~1.200~~ 1.460 | ~2.735 | ~1.445 |
| Sonido: nota, síntesis y error (#5) | 600 | 350 | 689 | 395 |
| Caja de música con barra (#6): bandas, formas, dinámica | ~~300~~ 360 | ~~180~~ 230 | 803 | 412 |
| Menú, recorrido de niveles, desbloqueo e íconos (#7) | ~~900~~ 495 | ~~450~~ 375 | 813 | 439 |
| Avance: navegador y link de guardar (#8), con `compile()` | ~~300~~ 520 | ~~180~~ 320 | 785 | 348 |
| Editor (#9), con `decompile()` | ~~1.800~~ 1.250 | ~~900~~ 710 | 2.004 | 811 |
| Avatar 16×16 como quinto nivel (#10) | ~~750~~ 210 | ~~600~~ 170 | 209 | 166 |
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

#5, decisiones del autor: tocar una celda terminada no suena (una nota siempre es un
acierto nuevo). Las tres ideas "matemáticas" juntas: raíces por quintas (Do Sol Re La
Mi, 2 columnas cada una), 2 pasos de la escala por fila con vuelta cada 5 filas, y
afinación justa (1, 9/8, 5/4, 3/2, 5/3) en vez de temperada. #5 quedó +90 / +45 sobre
lo estimado, por la tabla de afinación justa y los nombres de las ondas.

Ajuste del autor tras escuchar en su teléfono: sonaba un poco bajo, y la fila de abajo
sonaba "a bajo" de timbre. Se subió la ganancia un 50 % y todo una octava (Do4–Mi6,
262–1.308 Hz). El color dejó de elegir octava y solo elige la onda: con octava, la
cuadrada llegaba a Mi7. Si falta variedad, la octava puede volver solo para seno y
triangular.

Total medido con #5: 4.312 B sin comprimir, 2.539 B zip.

#6, la caja de música: al completar el dibujo, tras medio segundo, suena columna por
columna cada 0,25 s (los acordes cambian cada medio segundo). Las celdas de una columna
que caen en la misma altura suenan una vez, con la onda de la más baja: máximo 5 voces,
cada una a 1/√n del volumen. El autor eligió la barra que ilumina la columna que suena
(~100 B). Quedó +44 sin comprimir y −14 zip sobre lo estimado con barra.

Total medido con #6: 4.716 B sin comprimir, 2.755 B zip.

Pedido del autor en #6: que equivocarse suene muy mal. El error pasó a ser `buzz()`: la
nota equivocada y la correcta juntas (segunda menor), ambas en diente de sierra, bajando
un semitono en 0,4 s. +116 / +38, más de los ~70 calculados, por el nombre
`exponentialRampToValueAtTime`.

Total medido con #6 y el error nuevo: 4.832 B sin comprimir, 2.793 B zip.

Rediseño de la caja tras oír un 64×64: por columnas, cada columna alta tenía las 5
alturas, así que todos los dibujos grandes sonaban igual (5 combinaciones en 64
columnas). El autor propuso leer por bandas; Claude, que el fondo calle. Ahora:
bandas de 5 filas (un pentagrama), de arriba abajo; el color más usado calla; las
bandas vacías se saltan; tempo 0,2 s. El 64×64 de prueba pasó a 69 combinaciones en
2 min 46 s. `chord()` se reemplazó por `score()`, con 5 tests. El build ahora compila
el código unido para atrapar nombres de primer nivel repetidos entre archivos.
Costó +234 / +89, más de los +80 a 100 estimados.

Total medido: 5.066 B sin comprimir, 2.882 B zip.

Bug encontrado al escuchar el 64×64: silencio total, ni siquiera la nota del toque.
Causa, verificada grabando la salida de audio del sistema: `box()` creaba las 3.624
notas de una vez, bloqueaba la página 502 ms y dejaba mudo a Chrome. El corazón (33
notas) sonaba bien. Arreglo: cada paso crea sus notas cuando le toca, en el mismo
temporizador de la barra. Ahora el toque bloquea 13 ms y la grabación tiene sonido
en 74 de 80 tramos de 0,25 s. −12 B.

Total medido: 5.054 B sin comprimir, 2.880 B zip.

Prueba de composición: Amazing Grace (dominio público) dibujada con el diseño de quintas
sonaba con 19 de 34 notas en otra octava. Un prototipo "piano roll" (fila = nota fija)
la tocaba exacta, pero el autor prefirió las quintas. Después se probaron dos ideas de
Claude y el autor las aprobó: cada forma es una nota (suena donde empieza su color y
resuena lo que dura su racha, 0,6 a 2 s) y dinámica por luminosidad (negro 100 %,
blanco 40 %). El corazón pasó de 32 golpes a 17 notas; el 64×64, de 3.623 a 1.380.
`lum()` pasó a `note.js` y la grilla la reutiliza para el contraste de los números.
La barra ahora usa 'difference': antes era invisible sobre fondo blanco.
+165 / +107 en total.

Total medido: 5.219 B sin comprimir, 2.987 B zip.

#7: sin `#` se juega el tutorial (por defecto, una nota ♪ de 4×4 en blanco y negro;
el autor elige entre tres opciones). Al terminar cualquier dibujo, la barra de la
paleta pasa a ser el menú: ↺ tutorial, ▶ avatar (el corazón, provisional hasta #10),
♪ repetir la caja. Terminar desbloquea el editor en `localStorage.u`, a prueba de modo
privado. La caja se calla al cambiar de dibujo o al repetir. Bug encontrado: los
íconos salían como `â†º` en un servidor sin `charset`; el build ahora escapa todo lo
que no es ASCII (`ascii_only`), +12 / −17.

Total medido: 5.551 B sin comprimir, 3.189 B zip.

Pedido del autor en #7: el menú no se entendía y el tutorial podía ser un recorrido.
Ahora: nota ♪ → subida → casa → corazón (avatar provisional). El menú tiene ♪ y un
botón principal ancho, verde y pulsando: ▶ siguiente, o ↺ al final. El editor se
desbloquea al terminar el recorrido o un dibujo de afuera. Bug encontrado al probar:
un link externo no desbloqueaba, porque `indexOf` daba −1 y el "siguiente" era el
nivel 0. +324 / +169, contra ~165 estimados: el CSS de los botones pesó ~170 B, no 60.

Total medido: 5.875 B sin comprimir, 3.358 B zip.

Pedido del autor: al pasar el mouse, los botones parecían texto para copiar. Ahora
nada es seleccionable (también evita el menú de copiar en un toque largo), el cursor
es una mano y el botón se aclara con `brightness`. +91 / +42.

Total medido: 5.966 B sin comprimir, 3.400 B zip.

Pedido del autor: la barra (paleta y menú) va centrada. Con márgenes `auto` en el
primer y último botón, no con `justify-content:center`, que corta los primeros colores
cuando no caben (16 colores en un teléfono). Verificado en una barra de 360 px: el
color 1 parte en el borde y se desliza hasta el 16. +66 / +26.

Total medido: 6.032 B sin comprimir, 3.426 B zip.

#8, el avance: cada acierto se guarda en `localStorage`, con el dibujo compilado como
clave (el mismo para la forma legible, la compilada y el link de guardar). Al abrir un
link sin avance se recupera lo guardado; si el link trae avance, manda el link. El
botón ⇩ (U+21E9, mismo bloque que ↺) pone el link de guardar en la barra de
direcciones sin recargar y lo comparte (teléfono) o lo copia (PC), con ✓. El nivel del
recorrido ahora se reconoce por el dibujo, no por el link. `save.js` con 5 tests. La
revisión del build atrapó un `g` repetido entre `main.js` y `grid.js`. +785 / +348,
contra ~520 / 320 estimados: `compile()` y el compartir pesaron más de lo calculado.

Total medido: 6.817 B sin comprimir, 3.774 B zip.

#9, el editor: vive en el link `#~` + dibujo (el `~` no existe en las dos formas), así
que recargar no pierde nada; `#~` solo abre un 8×8 en blanco. Se entra con ✎, en la
barra al jugar y en el menú final, una vez desbloqueado; al final del recorrido ✎ es el
botón principal. Un toque pinta y suena su nota, sin acierto ni error. Tocar el color
elegido abre el selector de color del sistema (redondeado a `#rgb`); + agrega uno; ▦
recorre 4, 8, 16, 32, 64; ⇄ abre la forma legible, una fila por línea, que se puede
editar o donde pegar un link compilado; ♪ toca la caja; ▶ lo juega; ⇩ comparte el
dibujo sin avance. La barra pasó de `pointerdown` a `click`: el selector de color y
compartir solo abren desde un click completo en el teléfono. En el editor todas las
celdas llevan línea de grilla, y la grilla se acomoda bajo la caja de texto.
`edit.js` con 5 tests. +1.813 / +763: el zip calza; sin comprimir me pasé ~560.

Total medido: 8.630 B sin comprimir, 4.537 B zip.

Pedido del autor: en el editor, las herramientas van en su propia barra sobre la de
los colores (`<div id=q>`). La grilla ya no resta un alto fijo: mide las barras.
El CSS de las barras pasó a una clase compartida. +191 / +48.

Total medido: 8.821 B sin comprimir, 4.585 B zip.

El autor no pudo abrir el editor con un link `…/#~`: la app donde lo tocó dejó el `~`
final fuera del link. El juego nunca genera `#~` solo, así que no cambia el código: el
editor en blanco se comparte como `#~new` (documentado en `docs/link.md` y el README).
Para #11: revisar si las apps también cortan un `-` o `_` final de un link compilado.

Bug del autor: en el teléfono no se abría el selector de color, ni al tocar dos veces
un color ni con +. Causa: era un `<input type=color>` escondido al que el código le
hacía `click()`, y los navegadores de teléfono solo abren el selector con un toque
real sobre él. El clic simulado de la prueba en el PC no lo mostraba. Arreglo: un
`<input type=color>` invisible encima del color elegido (el segundo toque cae en él) y
encima de +. Mientras se elige no se reconstruye la barra que tiene el selector
abierto: un primer intento lo hacía y perdía el color (atrapado al probar). +265 / +85.

Total medido: 9.086 B sin comprimir, 4.670 B zip.

Dos bugs más del autor con + (en iPhone): en el PC, + solo agregaba el color después de
elegirlo; en iPhone, cada movimiento en el espectro agregaba un color hasta llegar a 16,
porque Safari avisa "terminado" (`change`) en cada movimiento. Arreglo: + agrega al tiro
un gris elegido, y su color se cambia tocándolo otra vez, como cualquier otro. Sin
selector propio en +, desaparece el problema. −140 / −54.

Total medido: 8.946 B sin comprimir, 4.616 B zip.

Pedido del autor: en el PC, + debe mostrar el cuadrito y abrir su selector. Ahora +
agrega el gris y le hace `click()` a su selector: en el PC se abre; en iPhone se
ignora y basta tocar el gris. El selector cambia solo ese color. +33 / +9.

Total medido: 8.979 B sin comprimir, 4.625 B zip.

El autor acepta que en iPhone + no abre solo el selector (se toca el gris). Pedido:
el selector de un color en el borde derecho se salía de la pantalla, porque el
navegador lo abre alineado con su input. Ahora, mientras el dedo baja sobre el color
elegido, su input se estira a toda la barra; el toque cae igual en él y el selector se
abre desde la izquierda; después vuelve a su cuadrito. Un primer intento lo estiraba
arriba de la pantalla (el `top:0` del CSS ganaba al `bottom:0`), atrapado al probar.
La ventanita nativa no se puede ver desde la automatización: lo confirma el autor.
+183 / +51.

Total medido: 9.162 B sin comprimir, 4.676 B zip.

Pasada de limpieza (sin cambiar comportamiento): se midieron las ideas una por una en
un script aparte. Entraron `const` → `let` en el build (−126 / −21, con una protección
si "const" aparece en un string, template o regex), una sola función `ls()` para el
almacenamiento (−15 / −4) y el CSS agrupado (−39 / +9; gana el sin comprimir). Se
descartaron: acortar las propiedades propias (−54, riesgo de romper en silencio), las
opciones "unsafe" de terser (0) y tres micro-ahorros (~75 B) que empeoraban la lectura.
Regresión completa en el navegador: recorrido, desbloqueo, editor y avance.

Total medido: 8.982 B sin comprimir, 4.660 B zip.

#10, el avatar: el autor dejó su avatar de 512×512, que en realidad es pixel art de
16×16 (bloques de 32 px, cada uno de un solo color). Un script aparte, sin librerías,
leyó el centro de cada bloque: 20 colores, y el formato admite 16. Se juntaron 4 a
mano, porque la regla automática borraba los ojos y la estrella blanca: be8→be6,
7c4→8d4, 9d5→8d4, 463→573. La forma legible se escribió en el ⇄ del editor en
producción y el link salió de ahí (206 caracteres, igual al de Node). El autor pidió
conservar el corazón: el avatar es el quinto nivel y su final desbloquea el editor.
La imagen se borró de la carpeta, no se subió a git. +209 / +166.

Total medido: 9.191 B sin comprimir, 4.826 B zip.

Pedido del autor: ✎ en el menú de un dibujo terminado abre un editor en blanco
(`#~new`). El ✎ de la barra mientras se juega sigue abriendo ese dibujo para
modificarlo. +29 / +10.

Total medido: 9.220 B sin comprimir, 4.836 B zip.

#11, prueba a mano del autor. El peor caso (64×64, 16 colores, con avance: 3.449
caracteres) llega entero en Chrome y por WhatsApp a Safari: no hay que bajar el límite
de la grilla. La forma legible y un link que termina en `-` también llegan enteros.
Un link que termina en `_` llega como "Broken link": quien convierte el texto en link
(GitHub Flavored Markdown y las apps que lo siguen) deja afuera la puntuación final
`. , : * _ ~` (por eso antes se perdió el `~`). Un link de guardar termina en `_`
cuando sus últimas 6 celdas están hechas. Se propuso un bit de relleno al final (~20
B, cambia el formato); el autor eligió dejarlo como está y documentarlo en
`docs/link.md`. El peor caso terminado sonó entero: 1.380 notas en 2 min 46 s.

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
- 2026-11-29: #5, el sonido. `note()` con 6 tests (rango, pentatónica, ondas, filas,
  progresión, error), sintetizador con afinación justa, error un semitono arriba.
- 2026-11-29: #6, la caja de música. `chord()` con 3 tests, programada en el reloj de
  audio, con la barra que recorre el dibujo.
