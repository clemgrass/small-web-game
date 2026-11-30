[English](README.en.md)

# Paintbox

Un juego web de pintar por números en pixel art: cada color es una nota, el dibujo terminado suena como una caja de música y cada dibujo viaja completo en el link. Todo el juego pesa 4.836 bytes comprimido.

![La casa del tercer nivel, pintada color por color: dos celdas mal pintadas conservan su número, y al terminar la barra de la caja de música recorre el dibujo](docs/media/pintar.gif)

> **Terminado** · v1.0.0 · Navegador (teléfono, tablet o PC) · Interfaz en inglés · Juégalo en [paintbox.pages.dev](https://paintbox.pages.dev) · Página en itch: [cgrassdev.itch.io/paintbox](https://cgrassdev.itch.io/paintbox)

## Cómo se juega

- Cada celda tiene un número. Eliges un color en la barra de abajo y pintas **una celda por toque o clic**. El color elegido no resalta sus celdas: encontrarlas con la vista es todo el desafío.
- Una celda bien pintada suena con su nota y pierde el número. Una mal pintada suena muy mal y se queda con el número visible, para volver a pintarla. No se pierde nunca.
- Al terminar, el dibujo se toca como una **caja de música**, de arriba abajo y de izquierda a derecha. El color más usado es el fondo y calla, así que la forma del dibujo es la melodía.
- Un recorrido de cinco dibujos enseña de a poco: una nota, una línea que sube, una casa, un corazón y, al final, el avatar del autor (16×16, 16 colores). Terminarlo desbloquea el **editor**, donde dibujas y compartes tus propios niveles.
- El botón ⇩ guarda: genera un link con el dibujo y lo que llevas pintado. El avance también queda en el navegador.

| Acción | Mouse | Pantalla táctil |
|---|---|---|
| Elegir un color | Clic en la barra | Tocar la barra |
| Pintar una celda | Clic | Tocar |
| Mover el dibujo | Arrastrar o la rueda | Arrastrar |
| Zoom | Ctrl + rueda | Pellizcar |

![El avatar del autor con sus últimas celdas por pintar; al terminarlo, la barra de la caja de música recorre sus bandas](docs/media/caja-de-musica.gif)

## Los dibujos viajan en el link

El juego no tiene servidor ni sistema de niveles: solo sabe leer links. Todo lo que va después del `#` es el dibujo, así que nunca llega al servidor. Hay dos formas:

- **Compilada**, la que genera el editor para compartir: bits en base64url, sin compresión. Un dibujo de 16×16 con 16 colores mide 206 caracteres.
- **Legible**, para escribirla a mano: `4x4.fff000.0011.0010.1110.1100` es la primera nota del recorrido (tamaño, paleta en hexadecimal y un dígito por celda).

El juego acepta las dos en la barra de direcciones. El editor se abre con [`#~new`](https://paintbox.pages.dev/#~new), y su botón ⇄ muestra la forma legible de lo que dibujas, para editarla como texto. Un link cortado nunca se muestra como un dibujo a medias: el juego dice "Broken link". El formato completo está en [docs/link.md](docs/link.md).

![En el editor se escribe la forma legible de un corazón, fila por fila; al completarla aparece el dibujo, y ▶ lo convierte en un nivel](docs/media/editor.gif)

## Contexto

Paintbox es un proyecto personal de noviembre de 2026. Es jugar la [js13kGames](https://js13kgames.com/) sin la presión del tiempo: el juego, el editor, el lector y el compilador del link y la caja de música caben en un zip de **13.312 bytes** o menos, hechos desde cero. Lo liviano es la gracia, y también asegura que corra en teléfonos viejos y baratos.

El peso de cada parte se estimó antes de escribirla y se midió después. Las cifras, las decisiones y los caminos descartados están en [`CONCEPTO.md`](CONCEPTO.md) y [`AVANCE.md`](AVANCE.md).

## Cómo está hecho

| | |
|---|---|
| Lenguaje | JavaScript (ES2015), sin frameworks ni librerías |
| Gráficos y sonido | Canvas 2D y Web Audio, sin archivos de imagen ni de audio |
| Peso | 9.220 B sin comprimir · **4.836 B** en zip (36,3 % de 13.312 B) |
| Tests | 42, con el test runner de Node |
| Navegadores | ES2015 y Pointer Events (desde iOS 13 y Chrome 2017, aprox.) |

- **Un solo archivo.** `src/*.js` son módulos ES para que los tests los importen. El build los une, quita `import` y `export`, los minifica con terser y los pega en `dist/index.html`. Además revisa que ningún nombre de primer nivel se repita entre archivos.
- **La nota de cada celda sale de su color, su fila y su columna.** La columna elige el acorde, en una cadena de quintas (Do, Sol, Re, La, Mi). La fila elige la altura dentro de una escala pentatónica en afinación justa, así ninguna combinación desafina. El color elige la onda: seno, cuadrada, triangular o diente de sierra. Es la misma nota al pintarla y en la caja de música: pintar es ensayar la canción a pedazos.
- **La caja de música lee el dibujo en bandas de 5 filas**, como pentagramas. Cada forma es una nota que suena donde empieza su color y resuena lo que dura (de 0,6 a 2 s). Los colores oscuros suenan más fuerte, porque pesan más a la vista.
- **Equivocarse suena mal a propósito:** la nota equivocada queda medio tono fuera de la escala y suena junto a la correcta, las dos bajando.
- **Un link válido solo puede tener dos largos.** El encabezado trae el tamaño y la cantidad de colores, así que el largo del dibujo, con o sin avance, está determinado. Cualquier otro largo es un link cortado.

## Correrlo y medirlo

Necesitas [Node.js](https://nodejs.org/) (Cloudflare construye con la 22) y `zip` (Info-ZIP).

```
npm ci          # instala terser 5.51.4, la única dependencia (solo para el build)
npm test        # los 42 tests
npm run build   # arma dist/index.html
npm run size    # arma game.zip y muestra las dos cifras; falla si el zip pasa los 13.312 B
```

`dist/index.html` se abre directo en el navegador. Cloudflare Pages publica `main` en [paintbox.pages.dev](https://paintbox.pages.dev).

El zip de la v1.0.0 está en [Releases](https://github.com/clemgrass/small-web-game/releases): se descomprime y se abre `index.html`, sin conexión. Desde ahí el botón ⇩ guarda un link que solo sirve en ese computador. Para compartir dibujos, usa la versión web.

## Créditos y licencia

- **Clemente Grass Briones** ([clemgrass](https://github.com/clemgrass)): diseño, programación y sonido. El último nivel del recorrido es su avatar, pixel art propio de 16×16.

No hay imágenes, audio ni fuentes de terceros: todo se dibuja y se sintetiza con código.

El código y la documentación se escribieron junto con Claude (programación en pareja con IA) y los revisó el autor. No hay arte ni audio generados con IA.

**Código:** [MIT](LICENSE).
