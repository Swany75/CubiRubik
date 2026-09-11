# CubiRubik

Cuarta fase: resolución animada de la cruz blanca, las esquinas blancas y las aristas de la segunda capa.

## Desarrollo

Node.js 22.12+ (o 20.19+).

```sh
npm install
npm run dev
```

`npm run build` verifica TypeScript y genera `dist/`. `npm run preview` sirve esa compilación.
`npm test` compila el motor y ejecuta las pruebas de permutaciones, cola, entrada, validación y solver con el runner de Node.

## Estructura

- `src/components/cube/`: escena, cámara, paleta compartida y representación visual del cubo.
- `src/components/cube-input/`: asistente de seis caras y corrección de errores.
- `src/stores/`: estado global del cubo, cola de movimientos y disponibilidad del visualizador con Zustand.
- `src/cube-engine/`: motor puro de estado, notación, permutaciones y scramble, independiente de React y Three.js.
- `src/App.tsx`: página y ayuda de interacción.
- `src/styles.css`: Tailwind CSS y estilos globales.

La representación tiene 27 piezas y 54 pegatinas. Blanco arriba, amarillo abajo, verde delante, azul detrás, rojo a la derecha y naranja a la izquierda. El asistente permite introducir los colores. El solver se detiene al completar las primeras dos capas. No hay resolución de la última capa ni panel de pasos.

## Motor y animación

`CubeState` contiene seis arrays de nueve colores: `U`, `D`, `F`, `B`, `L`, `R`. Los índices 0–8 recorren filas de izquierda a derecha mirando cada cara desde fuera. En U, el borde superior toca B; en D, toca F. Los ejes son X derecha, Y arriba, Z delante.

`applyMove(state, move)` devuelve un estado nuevo sin modificar el original. Acepta las seis letras, sus primas y dobles (18 movimientos). `applyMoves`, `inverseMove`, `createSolvedCube`, `isSolved` y `generateScramble` completan la API. Un giro sin sufijo es horario mirando la cara de frente, conforme a la [notación WCA](https://www.worldcubeassociation.org/regulations/#12a).

El render y el motor comparten la orientación de las caras. Durante el giro, el estado guarda la posición anterior; al finalizar se confirma la permutación y comienza el siguiente movimiento. La cola conserva los clics rápidos. Reset cancela la animación y los movimientos pendientes, vuelve al estado resuelto y conserva la cámara.

## Introducción de colores

El asistente sustituye los controles de depuración. Orden: blanco (U), verde (F), rojo (R), azul (B), naranja (L), amarillo (D). Para mirar cada cara de frente, coloca arriba el centro azul para U, el blanco para las cuatro caras laterales y el verde para D. Esto conserva la orientación de filas y columnas del motor.

El borrador empieza con 48 pegatinas vacías y seis centros fijos. Elige un color en la paleta y pulsa una pegatina. Atrás, Siguiente y los indicadores de cara conservan lo introducido durante la sesión; no se guarda al recargar la página.

Al pulsar «Validar y ver cubo» se comprueban las pegatinas pendientes, nueve unidades de cada color y centros únicos y correspondientes a su cara. Los errores indican filas y columnas y ofrecen enlaces a las caras; los excesos señalan candidatos a revisar, ya que el conteo no permite saber cuál se copió mal. La comprobación se actualiza al corregir. La entrada comprueba los conteos. Antes de resolver, el solver comprueba además la posibilidad física del estado: piezas, orientaciones y paridad. Los errores permiten volver a «Editar colores».

`cube-engine/input.ts` contiene el borrador y la validación pura. `loadCube` copia el resultado válido al store, cancela cualquier movimiento pendiente y evita compartir arrays con el formulario. El 3D muestra un ejemplo hasta la primera validación y después el estado actual, incluidos los movimientos aplicados por el solver. «Editar colores» conserva el borrador y permite volver a validarlo.

## Solver de las primeras dos capas

`cube-engine/solver.ts` exporta funciones puras que no modifican el estado recibido:

- `solveWhiteCross(state): Move[]` resuelve la cruz blanca y alinea sus aristas con los centros laterales.
- `solveWhiteCorners(state): Move[]` completa la primera capa; si es necesario, establece primero la cruz.
- `solveSecondLayer(state): Move[]` completa las aristas centrales; si es necesario, establece primero la primera capa.
- `solveFirstTwoLayers(state)` devuelve `{ phases, moves }`: tres fases con `id`, `label` y movimientos ordenados, más su concatenación.
- `isWhiteCrossSolved`, `isFirstLayerSolved` e `isFirstTwoLayersSolved` verifican los objetivos con las pegatinas laterales incluidas.

El planificador usa tablas finitas de las cuatro piezas objetivo. La cruz usa giros de cara; las esquinas usan inserciones de tres giros; la segunda capa usa los algoritmos de inserción a izquierda/derecha y sus inversos. Las tablas cubren 190.080 estados proyectados de cruz, 136.080 de esquinas y 26.880 de segunda capa. No depende de conocer el scramble, ni tiene un límite arbitrario de profundidad de búsqueda.

Las inserciones restauran las fases anteriores al finalizar cada algoritmo. Durante los giros intermedios pueden desplazarlas temporalmente, como ocurre al ejecutar los algoritmos del método principiante. Las pruebas verifican esta propiedad sobre cada pegatina protegida. El solver no ejecuta algoritmos para resolver la última capa; si las dos primeras ya están completas devuelve cero movimientos.

`cubies.ts` rechaza estados imposibles antes de planificar: conjuntos de piezas inexistentes o repetidas, esquinas reflejadas, suma de giros de esquinas, suma de volteos de aristas y paridad incompatible. Se basa en las [convenciones de orientación de piezas de Kociemba](https://www.kociemba.org/math/cubielevel.htm). Los algoritmos de inserción se adaptan al esquema del motor desde el [método principiante](https://ruwix.com/the-rubiks-cube/how-to-solve-the-rubiks-cube-beginners-method/).

El motor conserva **U = blanco** para mantener compatibles la entrada y la notación existentes. En sus arrays, la primera capa está en U y las filas superiores de los laterales. Al resolver, el visualizador gira el cubo entero 180° sobre X: **blanco abajo**, amarillo arriba y dos filas inferiores laterales resueltas. Esta transformación de vista no altera el estado ni las letras de los movimientos del motor. Al volver a aplicar una entrada manual se restaura la orientación de captura.

El botón temporal «Resolver primeras 2 capas» calcula el plan en un Web Worker y lo envía a la cola existente. «Mezclar para probar» genera una mezcla animada desde el cubo resuelto, incluso si la entrada anterior era imposible. «Detener» cancela el cálculo o la cola y devuelve cualquier giro inacabado al último estado confirmado. Si se aplica una nueva entrada mientras se calcula, se descarta el resultado anterior.

## Comprobación manual

1. Introducir un cubo físico válido siguiendo las referencias de orientación, y validar.
2. Pulsar «Resolver primeras 2 capas» y esperar a que termine la animación.
3. Comprobar blanco abajo completo, centros laterales alineados y sus dos filas inferiores uniformes. Orbitar para revisar las cuatro caras.
4. Repetir con «Mezclar para probar» y distintas configuraciones manuales.
5. Probar «Detener» durante una secuencia y resolver de nuevo desde el estado que queda.
6. Introducir una arista volteada manteniendo nueve pegatinas de cada color: el solver debe mostrar un error y permitir corregir la entrada.
7. Confirmar que la consola del navegador no contiene errores.

Las pruebas automatizadas incluyen 300 scrambles reproducibles y 300 estados físicos válidos generados directamente por piezas, además de estados imposibles, cobertura de tablas, conservación de fases y omisión de la última capa.

Integración basada en la [documentación de React Three Fiber](https://r3f.docs.pmnd.rs/getting-started/installation) y [Tailwind para Vite](https://tailwindcss.com/docs/installation/using-vite).
