# CubiRubik

Aplicación de aprendizaje con resolución guiada, reproducción automática, guardado local, accesibilidad visual y PWA sin conexión.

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
- `src/components/solution/`: cálculo asíncrono y panel de fases con navegación manual.
- `src/stores/`: estado global del cubo, cola de movimientos y disponibilidad del visualizador con Zustand.
- `src/cube-engine/`: motor puro de estado, notación, permutaciones y scramble, independiente de React y Three.js.
- `src/App.tsx`: página y ayuda de interacción.
- `src/styles.css`: Tailwind CSS y estilos globales.

La representación tiene 27 piezas y 54 pegatinas. Blanco arriba, amarillo abajo, verde delante, azul detrás, rojo a la derecha y naranja a la izquierda. El asistente permite introducir los colores. El solver completa las seis caras. El panel lateral permite avanzar y retroceder al ritmo del usuario; los botones de prueba se han retirado.

## Motor y animación

`CubeState` contiene seis arrays de nueve colores: `U`, `D`, `F`, `B`, `L`, `R`. Los índices 0–8 recorren filas de izquierda a derecha mirando cada cara desde fuera. En U, el borde superior toca B; en D, toca F. Los ejes son X derecha, Y arriba, Z delante.

`applyMove(state, move)` devuelve un estado nuevo sin modificar el original. Acepta las seis letras, sus primas y dobles (18 movimientos). `applyMoves`, `inverseMove`, `createSolvedCube`, `isSolved` y `generateScramble` completan la API. Un giro sin sufijo es horario mirando la cara de frente, conforme a la [notación WCA](https://www.worldcubeassociation.org/regulations/#12a).

El render y el motor comparten la orientación de las caras. Durante el giro, el estado guarda la posición anterior; al finalizar se confirma la permutación y comienza el siguiente movimiento. La cola conserva los clics rápidos. Reset cancela la animación y los movimientos pendientes, vuelve al estado resuelto y conserva la cámara.

## Introducción de colores

El asistente sustituye los controles de depuración. Orden: blanco (U), verde (F), rojo (R), azul (B), naranja (L), amarillo (D). Para mirar cada cara de frente, coloca arriba el centro azul para U, el blanco para las cuatro caras laterales y el verde para D. Esto conserva la orientación de filas y columnas del motor.

El borrador empieza con 48 pegatinas vacías y seis centros fijos. Elige un color en la paleta y pulsa una pegatina. Atrás, Siguiente y los indicadores de cara conservan lo introducido incluso al recargar la página o cerrar la pestaña.

Al pulsar «Validar y ver cubo» se comprueban las pegatinas pendientes, nueve unidades de cada color y centros únicos y correspondientes a su cara. Los errores indican filas y columnas y ofrecen enlaces a las caras; los excesos señalan candidatos a revisar, ya que el conteo no permite saber cuál se copió mal. La comprobación se actualiza al corregir. La entrada comprueba los conteos. Antes de resolver, el solver comprueba además la posibilidad física del estado: piezas, orientaciones y paridad. Los errores permiten volver a «Editar colores».

`cube-engine/input.ts` contiene el borrador y la validación pura. `loadCube` copia el resultado válido al store, cancela cualquier movimiento pendiente y evita compartir arrays con el formulario. El 3D muestra un ejemplo hasta la primera validación y después el estado actual, incluidos los movimientos aplicados por el solver. Si el solver rechaza la entrada, «Corregir colores» conserva el borrador y permite volver a validarlo.

## Solver de las primeras dos capas

`cube-engine/solver.ts` exporta funciones puras que no modifican el estado recibido:

- `solveWhiteCross(state): Move[]` resuelve la cruz blanca y alinea sus aristas con los centros laterales.
- `solveWhiteCorners(state): Move[]` completa la primera capa; si es necesario, establece primero la cruz.
- `solveSecondLayer(state): Move[]` completa las aristas centrales; si es necesario, establece primero la primera capa.
- `solveFirstTwoLayers(state)` devuelve `{ phases, moves }`: tres fases con `id`, `label` y movimientos ordenados, más su concatenación.
- `isWhiteCrossSolved`, `isFirstLayerSolved` e `isFirstTwoLayersSolved` verifican los objetivos con las pegatinas laterales incluidas.

El planificador usa tablas finitas de las cuatro piezas objetivo. La cruz usa giros de cara; las esquinas usan inserciones de tres giros; la segunda capa usa los algoritmos de inserción a izquierda/derecha y sus inversos. Las tablas cubren 190.080 estados proyectados de cruz, 136.080 de esquinas y 26.880 de segunda capa. No depende de conocer el scramble, ni tiene un límite arbitrario de profundidad de búsqueda.

Las inserciones restauran las fases anteriores al finalizar cada algoritmo. Durante los giros intermedios pueden desplazarlas temporalmente, como ocurre al ejecutar los algoritmos del método principiante. Las pruebas verifican esta propiedad sobre cada pegatina protegida. `solveFirstTwoLayers` conserva su alcance anterior: si las dos primeras capas ya están completas devuelve cero movimientos. El solver completo usa `solveCube`.

`cubies.ts` rechaza estados imposibles antes de planificar: conjuntos de piezas inexistentes o repetidas, esquinas reflejadas, suma de giros de esquinas, suma de volteos de aristas y paridad incompatible. Se basa en las [convenciones de orientación de piezas de Kociemba](https://www.kociemba.org/math/cubielevel.htm). Los algoritmos de inserción se adaptan al esquema del motor desde el [método principiante](https://ruwix.com/the-rubiks-cube/how-to-solve-the-rubiks-cube-beginners-method/).

El motor conserva **U = blanco** para mantener compatibles la entrada y la notación existentes. En sus arrays, la primera capa está en U y las filas superiores de los laterales. Al resolver, el visualizador gira el cubo entero 180° sobre X: **blanco abajo**, amarillo arriba y dos filas inferiores laterales resueltas. Esta transformación de vista no altera el estado ni las letras de los movimientos del motor. Al volver a aplicar una entrada manual se restaura la orientación de captura.

## Última capa y solver completo

`cube-engine/last-layer.ts` exporta:

- `recognizeYellowCross`: reconoce punto, línea, L y cruz.
- `countPlacedYellowCorners`: cuenta esquinas en la posición correcta, independientemente de su giro.
- `solveYellowCross`: forma la cruz **y permuta sus aristas para alinearlas con los centros**. Esta alineación es necesaria para que las seis fases resuelvan el cubo entero; se integra en la fase 4. Véase [alineación de las aristas amarillas](https://ruwix.com/the-rubiks-cube/how-to-solve-the-rubiks-cube-beginners-method/step-5-swap-yellow-edges/).
- `permuteYellowCorners`: coloca las esquinas sin alterar las aristas alineadas al terminar cada algoritmo.
- `orientYellowCorners`: repite el conmutador de cuatro movimientos por esquina, avanza la cara amarilla y verifica el ajuste final.
- `solveCube`: devuelve `{ phases, moves }` con las seis fases ordenadas. Las fases finales incluyen `pattern`, que describe el patrón inicial reconocido. Los métodos individuales también establecen las fases previas si aún faltan.

La selección de algoritmos usa búsquedas finitas sobre el patrón relevante: ocho orientaciones de aristas, 24 permutaciones de aristas y las permutaciones de esquinas compatibles. Cada acción incorpora los giros de alineación necesarios. Las esquinas se permutan mediante algoritmos conjugados para conservar la cruz alineada.

Se conservan las letras del motor: el U de los algoritmos de referencia (amarillo arriba) corresponde a D en el estado interno. La transformación x2 también intercambia F/B y U/D; R y L se conservan. Los movimientos devueltos son siempre los 18 movimientos estándar ya soportados, sin rotaciones globales ni notación adicional.

En la fase final, las capas inferiores pueden verse temporalmente desplazadas mientras se orientan las esquinas. Se completa cada bloque de cuatro movimientos y se procesan todas las esquinas antes de comprobar el cubo entero. Detener a mitad de esta fase deja un estado físico válido desde el que se puede volver a resolver.

El worker selecciona el método mediante `solveWithMethod` (principiante: `solveCube`); el panel muestra las seis fases, sus movimientos y el progreso global. El estado resuelto se anuncia únicamente cuando el motor tiene las seis caras correctas. Los cubos ya resueltos producen una lista vacía.

## Resolución paso a paso

Al validar las seis caras, el asistente da paso al cubo protagonista y al panel lateral. El plan se calcula en un Web Worker y se instala sin aplicar movimientos. Un error ofrece corregir la entrada conservando las 48 pegatinas o reintentar el cálculo.

El store guarda `solution`, `cursor` (número de movimientos confirmados) y `stepTarget` (posición que se confirmará al acabar la animación). `nextStep` aplica `moves[cursor]`; `previousStep` aplica el inverso de `moves[cursor - 1]`. Ambos ignoran clics mientras hay una animación activa. `finishMove` confirma a la vez el estado del cubo y el nuevo puntero, evitando desfases. El movimiento resaltado es el próximo por aplicar; durante un retroceso se resalta el que se está deshaciendo.

El panel mantiene las seis secciones, incluidas las fases inicialmente completadas. La lista desplaza su propio scroll para mantener visible el movimiento actual. Al terminar, Siguiente queda deshabilitado y Anterior permite repasar; si el cubo inicial ya está resuelto, las seis secciones están vacías y ambos botones quedan deshabilitados.

«Reiniciar · introducir otro cubo» cancela el cálculo o la animación, descarta plan, puntero y borrador, reinicia la cámara y vuelve a la cara blanca con solo los centros fijados. Las respuestas antiguas del worker se descartan y los callbacks antiguos de animación no pueden modificar la nueva sesión.

La notación se conserva como en el motor. Una leyenda bajo el cubo relaciona las letras con los colores centrales, independientemente de la cámara.

## Comprobación manual

1. Introducir y validar un cubo físico: aparecen las seis fases sin ejecutar movimientos automáticamente.
2. Pulsar Siguiente y comprobar que gira una sola capa y avanza el resaltado al acabar.
3. Pulsar Anterior: se anima el inverso y se recupera exactamente el estado anterior. Repetir hacia ambos lados, también entre fases.
4. Llegar al final y comprobar seis caras uniformes; retroceder desde el final sigue funcionando.
5. Reiniciar durante un giro: vuelve al asistente vacío, sin movimientos pendientes.
6. Probar un cubo ya resuelto y una entrada físicamente imposible.
7. Revisar el panel en móvil y la consola del navegador.

Las pruebas de navegación comparan todos los estados intermedios al avanzar y retroceder, verifican clics rápidos, callbacks duplicados, reinicios en ambos sentidos y resultados de cálculo obsoletos.

Las pruebas del solver completo incluyen 500 scrambles reproducibles, las 288 combinaciones de permutaciones compatibles de última capa, las 216 combinaciones de volteos y giros válidos, los 18 casos de un solo movimiento y el cubo resuelto. Comprueban el resultado de cada fase, la conservación de lo anterior al finalizarla, la notación y la inmutabilidad. Se mantienen además las pruebas del motor, la entrada y los 600 casos del solver de las primeras dos capas.

Integración basada en la [documentación de React Three Fiber](https://r3f.docs.pmnd.rs/getting-started/installation) y [Tailwind para Vite](https://tailwindcss.com/docs/installation/using-vite).

## Mejoras de entrada y espacio de trabajo

La paleta muestra el uso global de cada color (0–8), sin contar los centros. Al llegar a ocho se bloquean nuevas asignaciones de ese color, tanto en la interfaz como en `paintSticker`. «Borrar» vacía una pegatina editable; sustituirla por otro color también libera una unidad. Los centros siguen protegidos y la validación final conserva sus comprobaciones.

La introducción se integra en la cabecera y la aplicación ocupa la altura disponible del navegador. El desplazamiento necesario queda dentro del panel, también en pantallas bajas. «Ocultar panel» amplía la vista del cubo; «Mostrar panel» recupera el asistente o la resolución sin perder colores, fase ni movimientos. En móvil el panel se superpone a la vista 3D y el mismo botón permite alternar entre ambos.

## Guía, reproducción y cubos de práctica

La guía inicial explica caras, prima y giros dobles con ejemplos interactivos y una pregunta de comprobación. Se puede cerrar y volver a abrir desde «Opciones». Su demostración es independiente del estado del cubo.

«Reproducir» avanza por la misma navegación que Siguiente. Pausa termina el giro en curso y detiene los siguientes; cambiar de pestaña también pausa. Las velocidades 0,5×, 1×, 1,5× y 2× modifican tanto el giro como el intervalo. Los controles manuales se bloquean durante la reproducción. Con el panel oculto quedan disponibles play/pausa y el contador bajo el cubo. El total cuenta cada movimiento de notación como una unidad, incluido R2; retroceder reduce el progreso.

«Cubo aleatorio · practicar» y «Nuevo cubo aleatorio» generan un estado físico válido mediante movimientos desde resuelto e inician una nueva planificación. Sustituyen la sesión anterior.

## Preferencias y recuperación

«Opciones» permite alternar claro/oscuro y activar símbolos distintos para los seis colores. La paleta, la plantilla y las 54 pegatinas 3D comparten los símbolos. Las texturas se dibujan localmente, sin descargar fuentes.

`session/persistence.ts` guarda una instantánea versionada en localStorage: borrador, cara, color seleccionado, preferencias, panel, cubo confirmado, plan y puntero. No guarda animaciones pendientes ni reproducción activa. Al abrir, valida estructura, colores, notación y coherencia del resto del plan con el estado resuelto. Los datos incompatibles se descartan con aviso; los errores de almacenamiento se muestran en Opciones y no bloquean la aplicación. El progreso pertenece a ese navegador y dispositivo; borrar sus datos elimina el guardado. Si hay varias pestañas, se conserva la última que escriba.

## PWA y uso sin conexión

`npm run build` genera manifest, iconos PNG de 192 y 512 px y un service worker con una caché identificada por el contenido de la compilación. Precarga HTML, JavaScript, CSS, iconos y el worker del solver. No toma el control durante el desarrollo. Para comprobarlo:

1. Ejecutar `npm run build` y `npm run preview`.
2. Abrir la aplicación con conexión y esperar «Lista para usar sin conexión» en Opciones.
3. Desconectar la red y recargar: se puede retomar la sesión, generar otro cubo y calcular su solución.
4. Instalar desde el botón del navegador o desde Opciones cuando el navegador ofrezca la instalación.

En producción requiere HTTPS (localhost sirve para pruebas). La instalación depende del navegador; en Safari de iPhone se ofrece desde Compartir. Véase [requisitos de instalación de MDN](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable). Las actualizaciones quedan en espera hasta cerrar las pestañas de la versión anterior; al activarse se eliminan sus cachés.

## Métodos de resolución extensibles

`cube-engine/methods.ts` define `SolverMethod`, `ResolutionPlan` y fases con identificadores, etiquetas y movimientos. `method-registry.ts` aloja las implementaciones dentro del worker. Para añadir CFOP/F2L se incorpora una estrategia que cumpla el contrato y su entrada en `SOLVER_METHODS`. El selector, el panel y el guardado consumen ese contrato; el número de fases del panel procede del plan. Cambiar de método descarta el plan anterior y calcula desde el estado actual. El único método implementado por ahora es el principiante.

Las pruebas de sesión cubren cierre durante giros en ambos sentidos, restauración de borradores y preferencias, datos dañados, almacenamiento bloqueado y el contrato de métodos. Se conservan todas las pruebas anteriores del motor, solver y navegación.

## Acabados del cubo

En «Opciones → Acabado del cubo» se puede elegir Clásico, Cromado, Metalizado, Porcelana, Grafito o Neón. El botón «Ver en mi cubo» cierra las opciones para ver el resultado. Cada acabado define el material del marco y de las caras: metal, rugosidad, esmalte y, en Neón, emisión de color.

El catálogo tipado vive en `appearance/cube-skins.ts`. Los materiales físicos reciben reflejos de un entorno de estudio generado localmente con RoomEnvironment y PMREM; no se descargan HDR, imágenes ni fuentes. La PWA conserva los acabados sin conexión. Los colores del motor, los símbolos y la navegación no cambian al elegir un acabado.

La preferencia se guarda como `skin`. Las sesiones anteriores sin este campo y los identificadores desconocidos vuelven a Clásico conservando el borrador, cubo, solución y puntero.
