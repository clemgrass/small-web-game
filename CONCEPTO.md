# Concepto: pintar por números en 13 KB (nombre por definir)

Un juego web de **pintar por números en pixel art**, tranquilo y sin perder, donde cada dibujo viaja **completo en el link**, cada color suena como una nota y el dibujo terminado se toca como una **caja de música**. El juego, su editor y los traductores del link caben en **13 KB o menos**, hechos desde cero.

## Por qué existe

Al autor le entretiene que sea extremadamente liviano: es jugar la js13kGames sin la presión del tiempo. Lo liviano es la gracia, no un medio, y además asegura que corra en cualquier celular, tablet o PC con navegador, aunque sea viejo y barato. El peso se calcula **al bit antes de escribir cada parte**, y se mide y se muestra como parte del proyecto.

## Restricciones

- **Peso:** techo duro de **13.312 bytes** (13 × 1024) para el zip de todo el juego, medido como en la js13kGames. Se miden **dos cifras** en cada cambio: el juego sin comprimir y el zip. Se minimizan las dos; **cuando chocan, gana el juego sin comprimir**.
- **Todo desde cero:** ningún framework, librería, fuente externa ni archivo de imagen o audio. Nada se carga de otro servidor (regla de la js13k, que aquí se adopta).
- **Plataforma:** solo web, estático. Repo público en GitHub conectado a Cloudflare, 100% gratis. Sin servidor ni backend.
- **Aparatos:** celulares, tablets y PCs, aunque sean viejos. El corte es **navegadores con ES2015 y Pointer Events**, más o menos iOS 13 (2019) y Chrome de 2017 en adelante (fechas aproximadas, sin verificar). Así un solo manejador sirve para toque, mouse y arrastre. No incluye pantallas de tinta electrónica.
- **Idioma:** la interfaz va **solo en inglés** y casi sin texto, con íconos y números donde se pueda. El peso del juego **no se muestra dentro del juego**: se cuenta en el README y en una futura página de itch.io.
- **Presupuesto antes que código:** cada parte (lector del link, editor, sonido, dibujo en pantalla) tiene su peso estimado antes de escribirse, y se compara con lo medido después.

## Cómo se juega

- La grilla muestra un número en cada celda que hay que pintar. El jugador elige un color de la paleta y pinta **una celda por toque o clic**. Arrastrar mueve el dibujo. *(Cambiado por el autor al probar la grilla: pintar arrastrando se quitó para que cada celda sea una decisión y una nota.)*
- **No hay celdas vacías:** todas tienen color y se pinta el dibujo completo, fondo incluido. Como la nota de cada celda depende de su color, su fila y su columna, el fondo no suena como una nota pegada.
- **El color elegido no resalta sus celdas.** Encontrarlas con la vista es la única dificultad del juego.
- **Celda correcta:** suena la nota de ese color, el número desaparece y la celda queda bloqueada.
- **Celda equivocada:** suena mal, el color queda pintado encima pero el número sigue visible, y se puede volver a pintar las veces que haga falta. El número visible es la pista de que la celda no está lista.
- Al completar el dibujo, **suena la caja de música**: el dibujo se lee como un texto, en bandas de 5 filas (un pentagrama), de la banda de arriba a la de abajo y cada una de izquierda a derecha. Las celdas de cada columna de la banda suenan juntas, cada una con su nota. Como en el cilindro de una caja de música, donde solo suenan las púas, **el color más usado es el fondo y calla**. Un dibujo más grande da una melodía más larga, y su forma decide las notas. **Cada forma es una nota, no una ráfaga:** suena donde empieza su color en la fila y resuena lo que dura (de 0,6 a 2 s), así los bordes dan el ritmo y las áreas, la duración. **Los colores oscuros suenan más fuerte** (del 100 % para el negro al 40 % para el blanco), porque pesan más a la vista. *(Las formas como notas largas y la dinámica por luminosidad las propuso Claude; el autor las eligió al escuchar un prototipo, porque el dibujo "se presta para hacer dibujos con tonos interesantes". Se descartó un "piano roll" con filas de nota fija: permitía melodías exactas, pero el autor prefirió la progresión por quintas.)* El mismo dibujo toca siempre la misma melodía, así que quien dibuja en el editor también compone. *(Las bandas y el tamaño como largo de la recompensa los propuso el autor tras oír un 64×64, donde por columnas todos los dibujos sonaban igual; el fondo callado lo propuso Claude.)*
- **El zoom es obligatorio**, porque sin resaltado los números tienen que leerse bien en una pantalla chica.

## El sonido

- Todo se sintetiza con Web Audio, sin archivos.
- **Cada celda tiene su propia nota, que depende de su color, su fila y su columna.** Es la misma nota al pintarla y en la caja de música: pintar es ensayar la canción a pedazos, y el final la toca entera. *(La idea de usar color, fila y columna es del autor; que sea la misma función en los dos momentos lo propuso Claude.)*
- Propuesta de cómo armonizar *(de Claude; quien construye puede ajustarla escuchando)*:
  - **Columna:** el tiempo y la armonía. Las columnas avanzan por una progresión corta de acordes que se repite.
  - **Fila:** la altura dentro del acorde de esa columna, de grave abajo a agudo arriba, dando la vuelta para no salirse del rango audible.
  - **Color:** el timbre, con los cuatro tipos de onda que Web Audio trae gratis (seno, cuadrada, triangular y diente de sierra), más la octava.
  - Las notas salen siempre de una escala pentatónica, para que ninguna combinación desafine.
- Una columna puede tener hasta 64 celdas sonando a la vez. Quien construye limita cuántas notas suenan juntas para que no se vuelva ruido. *(Resuelto con las bandas de 5 filas: nunca más de 5 voces.)*
- El sonido de error sale de la escala a propósito, por ejemplo medio tono fuera o desafinado, para que "suena mal" sea una regla clara.

## Los niveles y el recorrido

- **No hay un sistema de niveles:** el juego solo sabe leer links. Los niveles incluidos son links guardados dentro del juego, en un **recorrido corto** que enseña de a poco: *(el recorrido lo propuso el autor al probar el menú; el orden, Claude)*
  1. **Nota ♪** (4×4, 2 colores): aprender a pintar. Es lo primero que ve quien entra sin un dibujo en el link.
  2. **Subida** (4×4, 2 colores): oír que la forma es la melodía.
  3. **Casa** (4×4, 5 colores): los colores y sus timbres.
  4. **Corazón** (8×8, 4 colores): el primer dibujo más grande.
  5. **Avatar del autor** (16×16, 16 colores): hecho **con el editor**, su primer caso de éxito, y el final del recorrido. *(El autor lo pasó de 32×32 a 16×16, que es la resolución real de su pixel art, y pidió conservar el corazón antes del avatar.)*
- **El editor queda oculto hasta terminar el recorrido**, como recompensa. El navegador recuerda que ya se desbloqueó. Quien llega con el link de un dibujo lo juega directo, sin tutorial, y al terminarlo también desbloquea el editor, porque ya entendió el juego. *(El autor pidió el desbloqueo al terminar el recorrido; que un dibujo de afuera también sirva lo propuso Claude.)*
- Al terminar un dibujo, la barra de la paleta pasa a ser el menú: ♪ para repetir la caja de música y un botón principal, más grande y pulsando: ▶ el nivel siguiente (en un dibujo de afuera, empezar el recorrido) o ↺ volver al inicio al final del recorrido.
- La galería de más dibujos vive **fuera del juego**, como links en el README. Cada dibujo de la galería cuesta cero bytes del presupuesto.

## El link: dos formas, como ensamblador y binario

El link es la fuente de verdad. El editor es una ayuda visual que lo escribe, como un compilador. El dibujo va después del `#`, así que nunca viaja al servidor.

- **Forma compilada:** la que el editor genera para compartir. Es ilegible pero cruda: bits empaquetados en base64, **sin trucos de compresión**. Lleva ancho, alto, cantidad de colores, la paleta (12 bits por color `#rgb`) y 4 bits por celda (uno de hasta 16 colores).
- **Forma legible:** lo más simple posible para escribirla a mano: tamaño, paleta en hexadecimal y un dígito hexadecimal por celda, sin trucos.
- **El juego acepta las dos en la barra de direcciones.** Reconoce la legible por cómo empieza, así que alguien puede escribir un nivel a mano y jugarlo al tiro. El editor compila la legible a la compilada y descompila al revés.
- **Avance:** se guarda solo en el navegador. Además, un botón "guardar" genera un link con el avance al final: 1 bit por celda, **solo las celdas correctas**. Lo pintado mal no se guarda. *(Lo propuso Claude: guardar errores exige anotar su color y multiplica los bytes para guardar algo que igual hay que corregir.)*
- **Link cortado:** como el encabezado trae el tamaño y la cantidad de colores, el largo de un link válido está determinado. Un link compilado solo puede medir exactamente dos largos: sin avance o con avance completo. Cualquier otro largo es un link cortado o roto, y el juego lo dice en vez de mostrar un dibujo a medias. En la forma legible, la cantidad de celdas tiene que ser ancho × alto. *(Lo propuso el autor; la regla de los dos largos exactos la agregó Claude.)*

### Límites y peor caso teórico

Grilla de 1×1 a 64×64, hasta 16 colores. Ninguna compresión puede achicar todos los dibujos (un dibujo de puro ruido no tiene nada que comprimir), así que **solo los límites garantizan el largo del link**, y cambiarlos cuesta cero bytes de código.

| Grilla máx. (16 colores) | Dibujo | + avance | Total aprox. |
|---|---|---|---|
| 64×64 | ~2.770 | +683 | **~3.450** |
| 48×48 | ~1.570 | +384 | **~1.960** |
| 32×32 | ~720 | +171 | **~890** |

Cuando el juego exista, el autor **prueba en la práctica** un link del peor caso en los canales donde comparte (por ejemplo, pegarlo en una app de chat y abrirlo). Si se corta, se baja el límite de la grilla. En la misma prueba se ve si `+`, `/` y `=` sobreviven al copiar, o si hay que usar la variante de base64 para URL (`-` y `_`).

Ojo con el peso: los links del tutorial y del avatar viven dentro del juego. El avatar compilado son unos 720 caracteres, o sea unos 720 bytes del presupuesto.

### Trucos de compresión

Se parte **sin trucos**. Un truco (repetir un color N veces, copiar la fila de arriba, usar solo los bits que la paleta necesita) entra solo si el proyecto calcula cuántos bytes agrega al juego, en el lector y también en el compilador del editor, y cuánto acorta los links de un set de dibujos de prueba, y el autor lo aprueba caso a caso.

## El editor

- Se pinta el dibujo en una grilla con la paleta elegida, se ajusta el tamaño y los colores.
- Muestra el link compilado y la forma legible, y traduce entre las dos.
- Se puede probar el dibujo, incluida su melodía, antes de compartirlo.

## Metas, no-metas y anti-metas

- **Metas:** que pintar sea relajante y descubrir el dibujo dé gusto; que todo (juego, editor, compilador, descompilador y caja de música) quepa en el menor número de bytes posible, con 13 KB como techo; que corra en aparatos viejos; que el peso sea una cifra que se muestra.
- **No-metas para la primera versión:** convertir una imagen en dibujo (queda para la v2, y también se hará en el mínimo de bytes); trucos de compresión del link sin justificar; más niveles incluidos que el tutorial y el avatar.
- **Anti-metas:** resaltar las celdas del color elegido; cualquier recurso externo, librería o framework; archivos de imagen o de audio; un servidor o backend; perder el avance sin aviso; un link cortado que se muestre como un dibujo válido.

## Caminos considerados

- **El concepto** salió de una lluvia de 34 ideas. El autor eligió pintar por números, que junta el instrumento (cada toque es una nota) con el nivel en el link.
- **Celdas:** pixel art en grilla en vez de zonas irregulares como en los libros de pintar. Las zonas se ven más como el libro, pero cuestan muchos más bytes en el link y en el dibujo.
- **Formato del link:** (1) dos formatos con dos lectores separados; (2) un solo lenguaje de instrucciones, donde lo escrito a mano y lo optimizado se leen igual; (3) el 2 más bloques empaquetados. El autor primero eligió solo la forma compilada, para el menor código. Después vio que el lector de la forma legible ya vive en el editor, que está en el mismo archivo, y eligió **dos formas crudas, sin trucos**, aceptadas también en la barra de direcciones (opción B frente a A, que las aceptaba solo dentro del editor).
- **Melodía:** caja de música (el dibujo es la partitura) frente a repetir el orden en que se pintó. Ganó la caja de música: el editor pasa a ser también compositor y no hay que guardar el orden.
- **Error:** se descartó bloquear el color equivocado, porque basta tocar todo para ganar. Se descartó marcar el error, porque hace el trabajo de buscar por el jugador.

## Lo que queda para quien construye

- El nombre del juego.
- La sintaxis exacta de las dos formas del link y el orden de los bits, con el cálculo al bit escrito antes del código.
- Cómo se hace el zoom (botones, pellizco o ambos) según lo que soporten los teléfonos viejos.
- El aspecto: tipografía de los números, colores de la interfaz y cómo se ve una celda mal pintada.
- El timbre de las notas, el tempo de la caja de música y el sonido de error.
- El presupuesto de bytes por parte.
- La progresión de acordes, cuántas notas suenan juntas y el mapeo exacto de color a timbre y octava.
- Los íconos y las pocas palabras en inglés de la interfaz.
- Las herramientas para minificar, medir y empaquetar, con versiones verificadas en la documentación oficial.
- El repo es de portafolio. *(Lo supuso Claude, como en los juegos anteriores, y el autor no lo corrigió.)*
