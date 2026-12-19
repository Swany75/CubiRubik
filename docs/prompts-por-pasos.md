# Prompts por pasos — App "Resuelve tu Cubo de Rubik"

**Cómo usar este documento:** copia el prompt de un paso, pégalo en tu IA de código (Claude Code, Cursor, etc.) dentro del mismo proyecto, deja que lo implemente, y revisa la checklist de ese paso. Si algo falla o quieres cambiarlo, pídeselo ahí mismo antes de continuar. Solo cuando estés conforme, pasa al siguiente paso. Cada prompt asume que los pasos anteriores ya están hechos, así que no hace falta repetir todo el contexto cada vez.

---

## Paso 1 — Proyecto base y visualizador 3D estático

**Qué construye:** el esqueleto del proyecto y un cubo de Rubik en 3D, resuelto, centrado y rotable, sin ninguna otra funcionalidad todavía.

**Prompt:**
```
Quiero crear una aplicación web para aprender a resolver el cubo de Rubik.

Configura un proyecto con: React + TypeScript + Vite, Three.js a través de
@react-three/fiber y @react-three/drei (para OrbitControls), Zustand para
estado global, y Tailwind CSS para estilos.

En esta primera fase, quiero únicamente:
- Una página con un cubo de Rubik 3x3 en 3D, en estado resuelto (colores
  reales: blanco, amarillo, rojo, naranja, azul, verde), centrado en pantalla.
- Controles de órbita: poder rotar la cámara arrastrando, hacer zoom y pan,
  para ver el cubo desde cualquier ángulo.
- Estructura de carpetas limpia, pensada para ir añadiendo más lógica
  después (deja un módulo separado, ej. `cube-engine`, vacío por ahora,
  para la lógica del cubo que añadiremos en el siguiente paso).

No implementes todavía: introducción de colores, resolución, ni animación
de movimientos. Solo el visualizador estático y rotable.
```

**Cómo comprobar que está OK antes de seguir:**
- El proyecto arranca sin errores (`npm run dev` o equivalente).
- Se ve un cubo de Rubik resuelto, centrado, con los 6 colores correctos.
- Puedes arrastrar para rotar la cámara, hacer zoom y pan con fluidez.
- No hay errores en la consola del navegador.

---

## Paso 2 — Motor del cubo (estado interno + movimientos)

**Qué construye:** la lógica que representa el cubo internamente y sabe aplicar movimientos (R, U', F2...), conectada al render 3D para que un movimiento gire visualmente la capa correcta.

**Prompt:**
```
Continuamos con el mismo proyecto del cubo de Rubik (ya tenemos el
visualizador 3D estático y rotable). Ahora implementa el motor del cubo:

- En el módulo `cube-engine`, representa el estado del cubo como 6 caras
  (U, D, F, B, L, R), cada una con un array de 9 colores.
- Implementa una función que aplique un movimiento en notación estándar
  (U, U', U2, D, D', D2, L, L', L2, R, R', R2, F, F', F2, B, B', B2) y
  actualice el estado correctamente según la física real de un cubo de Rubik.
- Conecta ese estado con el visualizador 3D: al aplicar un movimiento, la
  capa correspondiente debe girar visualmente 90° (o 180°) en el sentido
  correcto, con una animación suave.
- Añade controles temporales de depuración (botones o consola) para poder
  probar movimientos sueltos y una función "scramble" que aplique una
  secuencia aleatoria de movimientos válidos, y otra "reset" que vuelva al
  cubo resuelto. Estos controles son solo para testear, se podrán quitar
  o esconder más adelante.

No implementes todavía la introducción manual de colores del usuario ni
el solver. Solo el motor de estado + movimientos + su animación.
```

**Cómo comprobar que está OK antes de seguir:**
- Al pulsar un movimiento suelto (ej. "R"), gira la capa correcta, en el
  sentido correcto, y el estado interno queda coherente.
- Si aplicas un movimiento y luego su inverso, el cubo vuelve exactamente
  al estado anterior.
- Una secuencia conocida que debe devolver el cubo a resuelto (por ejemplo,
  aplicar "R" cuatro veces seguidas) efectivamente lo deja resuelto.
- El botón de scramble desordena el cubo visualmente de forma correcta.

---

## Paso 3 — Asistente de introducción del cubo del usuario

**Qué construye:** el wizard cara por cara para que el usuario indique cómo tiene su cubo físico, con validación.

**Prompt:**
```
Continuamos con el mismo proyecto (ya tenemos visualizador 3D + motor de
movimientos). Ahora añade el asistente de introducción de colores, que
sustituirá a los controles de depuración del paso anterior:

- Flujo guiado cara por cara, en este orden: blanco, y luego el resto de
  caras por su color central, terminando en amarillo.
- Para cada cara: plantilla 2D de 3x3, con el centro ya fijado (no
  editable), y el usuario pulsa cada una de las 8 pegatinas restantes
  para asignarle un color de una paleta con los 6 colores.
- Indicador de progreso (ej. "Paso 2 de 6 · cara verde") y botones
  "Atrás" / "Siguiente".
- Al terminar las 6 caras, valida automáticamente:
  - Debe haber exactamente 9 pegatinas de cada uno de los 6 colores.
  - Ningún color puede repetirse como centro.
  - Si algo no cuadra, indica claramente qué cara o pegatina revisar,
    sin obligar a reiniciar todo el proceso.
- Cuando la validación pasa, usa ese resultado para fijar el estado del
  `cube-engine` (en vez del scramble aleatorio), y muéstralo en el
  visualizador 3D ya construido.

No implementes todavía el solver ni el panel de pasos. Por ahora, tras
validar, basta con mostrar en el cubo 3D exactamente lo que el usuario
introdujo.
```

**Cómo comprobar que está OK antes de seguir:**
- Puedes recorrer las 6 caras, elegir colores y navegar atrás/adelante
  sin perder lo ya introducido.
- Si metes un conteo de colores incorrecto, la app te avisa con claridad
  y te deja corregirlo.
- Al validar correctamente, el cubo 3D muestra exactamente la
  configuración que escribiste (compruébalo con un cubo físico delante).

---

## Paso 4 — Solver: primeras dos capas

**Qué construye:** el cálculo automático de los movimientos para las 3 primeras fases (cruz blanca, esquinas blancas, segunda capa).

**Prompt:**
```
Continuamos con el mismo proyecto (visualizador 3D + motor de movimientos +
asistente de introducción de colores ya funcionando). Ahora implementa,
dentro de `cube-engine`, el solver para las primeras dos capas del método
principiante, en dos fases:

1. Cruz blanca
2. Esquinas blancas (primera capa completa)
3. Segunda capa (aristas)

Cada fase debe devolver la lista ordenada de movimientos (en la misma
notación estándar del paso 2) que, aplicados desde cualquier estado
inicial válido, completan esa fase sin deshacer lo ya resuelto en fases
anteriores.

Algoritmos de referencia que puedes usar como base:
- Insertar esquina blanca: R' D' R D (repetir hasta encajar)
- Segunda capa, arista a la derecha: U R U' R' U' F' U F
- Segunda capa, arista a la izquierda: U' L' U L U F U' F'

Para probarlo, añade un botón temporal "resolver primeras 2 capas" que
tome el estado actual del cubo (puede venir del scramble o de la
introducción manual), calcule la lista de movimientos y los aplique uno
a uno sobre el motor ya existente.

No implementes todavía la cruz amarilla ni el resto de la última capa.
```

**Cómo comprobar que está OK antes de seguir:**
- Probando con varios cubos distintos (scramble aleatorio o introducidos
  a mano), tras pulsar el botón, las dos primeras capas quedan resueltas:
  la cara blanca completa y los 4 laterales con sus dos filas inferiores
  del color correcto.
- No se generan movimientos inválidos ni se rompe lo ya resuelto en fases
  previas.

---

## Paso 5 — Solver: última capa

**Qué construye:** el cálculo automático de las 3 fases finales, completando el solver entero.

**Prompt:**
```
Continuamos con el mismo proyecto (el solver de las dos primeras capas ya
funciona). Ahora completa el solver con las 3 fases restantes del método
principiante:

4. Cruz amarilla
5. Colocar las esquinas amarillas en su sitio (permutación)
6. Orientar/rotar las esquinas restantes (fase final)

Cada fase debe reconocer el patrón concreto del cubo (por ejemplo:
"punto", "línea" o "L" en la cruz amarilla; cuántas esquinas ya están
bien colocadas, etc.), elegir el algoritmo correspondiente, y añadir los
giros de U necesarios para alinear antes de aplicarlo. Sigue devolviendo
listas de movimientos en la misma notación que el resto del solver.

Algoritmos de referencia:
- Cruz amarilla: F R U R' U' F' (repetir según el caso)
- Permutar esquinas amarillas: U R U' L' U R' U' L
- Orientar esquinas amarillas: R' D' R D repetido por esquina, girando U
  entre una y otra, con ajuste final de U

Extiende el botón temporal de prueba para que ahora resuelva el cubo
completo (las 6 fases seguidas), no solo las dos primeras capas.
```

**Cómo comprobar que está OK antes de seguir:**
- Probando con muchos cubos distintos (varios scrambles aleatorios),
  tras ejecutar las 6 fases seguidas, el cubo queda completamente resuelto
  (6 caras de un solo color) el 100% de las veces.
- Prueba también casos ya parcialmente resueltos o poco desordenados, para
  confirmar que el solver no falla en casos "fáciles".

---

## Paso 6 — Panel lateral de resolución paso a paso

**Qué construye:** la experiencia final de usuario: cubo 3D protagonista + panel lateral navegable con los movimientos, sustituyendo los botones de prueba.

**Prompt:**
```
Continuamos con el mismo proyecto (el solver completo de 6 fases ya
funciona). Ahora construye la interfaz final de resolución, quitando los
botones de prueba usados hasta ahora:

- El cubo 3D queda centrado y protagonista en pantalla.
- Un panel lateral muestra las 6 fases como secciones (ej. "4. Cruz
  amarilla"), y dentro de cada una la lista de movimientos en notación
  (ej. R' L U D'), resaltando visualmente el movimiento actual.
- Botones "Anterior" / "Siguiente" para avanzar o retroceder movimiento a
  movimiento al ritmo del usuario. "Siguiente" aplica el movimiento actual
  sobre el cubo 3D con su animación; "Anterior" aplica el inverso y
  retrocede el puntero, dejando el cubo exactamente como estaba antes.
- Indicador de progreso global (ej. "Movimiento 14 de 52 · Fase 3 de 6").
- Botón para reiniciar la resolución o volver a introducir el cubo desde
  cero (vuelve al asistente del paso 3).
```

**Cómo comprobar que está OK antes de seguir:**
- Navegando con "Siguiente" hasta el final, el cubo termina resuelto y
  coincide con el resultado calculado por el solver.
- Navegando hacia atrás en cualquier punto, el cubo vuelve exactamente al
  estado correcto anterior (puedes ir y venir sin que se descuadre).
- El panel agrupa bien las 6 fases, muestra la notación con claridad y
  resalta el movimiento actual.
- El botón de reiniciar te devuelve limpiamente al asistente de colores.

---

## Paso 7 — Mejoras opcionales (a la carta)

Con el flujo completo ya funcionando (pasos 1-6), estas mejoras son
independientes entre sí: pide solo las que te interesen, una por prompt,
para no mezclar cambios.

- Guía inicial interactiva explicando la notación (R, R', U, U2...).
- Reproducción automática de movimientos (play/pausa + velocidad).
- Contador de movimientos totales.
- Botón de "cubo aleatorio" (scramble) visible para el usuario final, no
  solo para pruebas internas.
- Modo daltónico: añadir un símbolo o letra a cada pegatina además del color.
- Guardar el progreso para retomar la resolución si se cierra la pestaña.
- Modo oscuro/claro.
- Convertir la web en PWA instalable (manifest + service worker).
- Dejar la arquitectura abierta para añadir en el futuro un método más
  avanzado (ej. F2L/CFOP) como alternativa al principiante.

---

## Paso 8 — Sistema de diseño (estética Apple)

**Qué construye:** un sistema de diseño completo, estilo Apple, aplicado retroactivamente a todo lo ya construido (pasos 1-6).

**Prompt:**
```
Actúa como Principal Designer de Apple. Vamos a definir el sistema de
diseño completo de esta app de cubo de Rubik (llamémosla "[NOMBRE DE TU
APP]") y luego aplicarlo a todo lo ya construido en los pasos 1-6.

Fundamentos:
- Sistema de color: paleta primaria de marca, colores semánticos (éxito,
  error, aviso, información), soporte completo de modo claro/oscuro, y
  contraste accesible (WCAG AA como mínimo). Trata los 6 colores del cubo
  (blanco, amarillo, rojo, naranja, azul, verde) como una paleta funcional
  aparte, claramente diferenciada de los colores de la interfaz.
- Tipografía: escala de 9 niveles, responsive, con jerarquía clara
  (títulos, cuerpo, notación de movimientos, etiquetas), usando la pila
  de fuentes del sistema (San Francisco / -apple-system).
- Grid de 12 columnas y sistema de espaciado en múltiplos de 8px.
- Movimiento: define curvas de easing y duraciones estándar (rápida,
  media, lenta) coherentes con el lenguaje de animación de Apple, y
  aplícalas tanto a los giros del cubo 3D como a las transiciones de la
  interfaz.

Diseña 30+ componentes con sus estados, anatomía, uso, accesibilidad y
especificación de código, incluyendo como mínimo los específicos de esta
app: visualizador 3D (contenedor, controles de zoom/reset), rejilla de
cara para introducir colores, selector de color/paleta, indicador de
progreso del asistente, tarjeta de fase, chip de movimiento en notación,
panel lateral de pasos, botones (primario/secundario/terciario), diálogo
de confirmación, mensaje de validación/error, tooltip, toggle claro/oscuro.

Entrega también: patrones de uso, un archivo de design tokens en JSON,
principios de diseño, do's/don'ts, y una guía para desarrolladores.
Todo listo para publicar.

Por último, aplica estos tokens y componentes a la interfaz ya construida
(visualizador 3D, asistente de colores, panel de pasos) para que todo el
look and feel cambie de forma coherente, sin romper la funcionalidad ya
implementada.
```

**Cómo comprobar que está OK antes de seguir:**
- Existe un archivo/tema central de tokens (color, tipografía, espaciado,
  radios, sombras, duraciones) y los componentes lo usan en vez de
  valores sueltos.
- El modo oscuro funciona en toda la app, no solo en una pantalla.
- La tipografía y el espaciado son consistentes en todas las pantallas ya
  construidas.
- Las animaciones del cubo y de la interfaz se sienten fluidas y
  coherentes, no como un añadido.
- El contraste de texto y de las pegatinas del cubo cumple accesibilidad.
- Existe alguna referencia visual (página de estilo, storybook o
  documento) donde se ven los componentes documentados.

---

## Paso 9 — Diseño visual del roadmap de logros

**Qué construye:** el diseño de la sección de logros, estilo Duolingo, con datos de ejemplo (sin lógica real todavía).

**Prompt:**
```
Continuamos con el mismo proyecto, ya con el sistema de diseño del paso
anterior aplicado. Ahora diseña la sección de logros: una página tipo
"roadmap" de progreso, inspirada visualmente en el árbol de habilidades
de Duolingo, adaptada a nuestro estilo Apple ya definido.

- Un camino vertical serpenteante con un nodo por cada una de las 6 fases
  de resolución (cruz blanca, esquinas blancas, segunda capa, cruz
  amarilla, posicionar esquinas, orientar esquinas), más un nodo final
  especial para "cubo resuelto".
- Estados visuales claros por nodo: bloqueado (gris, con candado),
  disponible/actual (resaltado, con animación sutil tipo pulso),
  completado (con check o trofeo, mostrando el color/skin que desbloqueó).
- Al tocar un nodo se abre una tarjeta/modal con: nombre de la fase, una
  descripción breve, y si está desbloqueado, la skin ganada; si está
  bloqueado, qué hace falta para desbloquearlo.
- Una pantalla o animación de celebración (confeti, rebote, etc.) que
  aparecerá justo al completar una fase en el panel de pasos del paso 6,
  antes de volver al roadmap actualizado.
- Una sección "armario de skins": una galería de las skins ya
  desbloqueadas, con una mini vista previa en 3D del cubo con cada skin
  aplicada, y la posibilidad de seleccionar cuál usar en el visualizador
  principal.
- Mantén coherencia con el sistema de diseño Apple ya definido (tipografía,
  espaciado, tokens de color), pero permítete una capa más lúdica y
  colorida solo en esta sección (nodos más redondeados, iconografía con
  personalidad), sin romper la identidad general de la app.

No implementes todavía la lógica de qué desbloquea qué ni la persistencia
de logros; eso es el siguiente paso. Por ahora, usa datos de ejemplo
(mock) para poder ver y validar el diseño completo.
```

**Cómo comprobar que está OK antes de seguir:**
- El camino/roadmap se ve y se navega bien tanto en móvil como en
  escritorio.
- Los 3 estados de nodo (bloqueado, actual, completado) son visualmente
  distintos y claros de un vistazo.
- El modal/tarjeta de detalle de cada nodo se abre y muestra la
  información correcta.
- La animación de celebración se ve fluida y no bloquea la app (se puede
  cerrar/continuar).
- El armario de skins muestra bien las skins de ejemplo con su vista
  previa en 3D.
- El estilo general se sigue reconociendo como parte de la misma app
  (coherente con el sistema Apple), aunque esta sección tenga más color
  y personalidad.

---

## Paso 10 — Lógica del roadmap de logros

**Qué construye:** la mecánica real de desbloqueo de logros y skins, conectada al progreso real del usuario.

**Prompt:**
```
Continuamos con el mismo proyecto (ya tenemos el diseño visual del
roadmap de logros, con datos de ejemplo). Ahora implementa la lógica real:

- Define un logro por cada una de las 6 fases del método (cruz blanca,
  esquinas blancas, segunda capa, cruz amarilla, posicionar esquinas,
  orientar esquinas), más un logro final "primera resolución completa".
- Un logro se desbloquea automáticamente cuando el usuario termina de
  recorrer todos los movimientos de esa fase en el panel de pasos
  (construido en el paso 6), sin necesidad de ninguna acción manual.
- Cada logro desbloquea una skin visual para el cubo 3D (cambia el
  material/textura de las pegatinas en el visualizador). Sé creativo con
  las skins, por ejemplo:
  1. Cruz blanca → colores pastel
  2. Esquinas blancas → colores metálicos
  3. Segunda capa → efecto cromado/espejo
  4. Cruz amarilla → efecto neón/glow
  5. Posicionar esquinas → efecto cristal/translúcido
  6. Orientar esquinas → efecto madera o mate
  7. Cubo resuelto (logro final) → skin especial dorada/holográfica, con
     una celebración distinta y más vistosa que el resto
  Puedes ajustar o mejorar esta lista si se te ocurren skins más
  atractivas o más fáciles de implementar en Three.js.
- Persiste los logros y skins desbloqueadas del usuario (para que no se
  pierdan al recargar la página), y haz que las skins ya desbloqueadas se
  puedan aplicar en cualquier momento desde el armario de skins, sin
  depender de estar resolviendo un cubo en ese momento.
- El sistema no debe penalizar errores ni tiempo: el objetivo es solo
  completar el método básico paso a paso, no competir por velocidad.
- Conecta esta lógica real con el diseño ya construido en el paso
  anterior, sustituyendo los datos de ejemplo por el estado real de
  logros del usuario.
```

**Cómo comprobar que está OK antes de seguir:**
- Al completar una fase real en el panel de pasos, el logro
  correspondiente se desbloquea automáticamente y el roadmap se
  actualiza.
- La skin desbloqueada se aplica y se ve correctamente en el
  visualizador 3D.
- Cerrando y volviendo a abrir la app, los logros y skins desbloqueados
  se mantienen.
- Se puede cambiar de skin libremente desde el armario, sin perder el
  progreso de logros.
- Resolver el cubo completo (las 6 fases) desbloquea el logro final y su
  skin especial con la celebración correspondiente.

---

## Paso 11 — Indicadores de orientación completos en el configurador

**Qué construye:** completa las ayudas de orientación del asistente de colores (paso 3) en las 4 direcciones más la cara de atrás, usando recuadros de color en vez de texto.

**Prompt:**
```
Continuamos con el mismo proyecto. En el asistente de introducción de
colores (paso 3), cada pantalla de cara ya muestra una ayuda de
orientación como "↑ Arriba: centro azul" para indicar qué centro debe
quedar arriba mientras se rellena esa cara. Amplía esa ayuda:

- Añade el mismo tipo de indicador para las otras tres direcciones:
  izquierda, derecha y abajo, mostrando en cada caso qué color de centro
  debe quedar en esa posición mientras el usuario mira la cara actual
  (según la orientación fija que ya usa el asistente).
- Añade además un quinto indicador para la cara de atrás (la opuesta a la
  que se está rellenando, que el usuario no ve en ese momento): un
  recuadro con el rótulo "Cara de atrás:" y su color.
- En los 5 indicadores (arriba, izquierda, derecha, abajo, cara de atrás),
  sustituye el nombre del color escrito en texto por un recuadro/swatch
  relleno de ese color (manteniendo la flecha y la etiqueta de posición,
  ej. "↑ Arriba: [recuadro azul]"), para que se reconozca de un vistazo.
- Estos 5 indicadores deben recalcularse automáticamente según la cara
  que se esté rellenando en cada momento del asistente, sin tener que
  definirlos a mano cara por cara.
```

**Cómo comprobar que está OK antes de seguir:**
- En cada una de las 6 pantallas del asistente aparecen los 4 indicadores
  de dirección (arriba, izquierda, derecha, abajo) más el de cara de
  atrás, con el color correcto para esa cara concreta.
- Los colores mostrados respetan las parejas opuestas reales de un cubo
  (blanco-amarillo, rojo-naranja, azul-verde).
- Los 5 indicadores muestran un recuadro de color en vez de texto con el
  nombre del color.
- Al cambiar de cara, los 5 indicadores se actualizan solos, sin quedarse
  con los de la cara anterior.

---

## Paso 12 — Auditoría y auto-mejora de la app completa

**Qué construye:** no añade funcionalidad nueva; revisa todo lo construido hasta ahora en busca de errores, redundancia y problemas de escalabilidad/rendimiento, y corrige lo que se pueda arreglar sin riesgo. Puedes repetir este paso más adelante, cada vez que añadas funcionalidad nueva, no solo una vez al final.

**Prompt:**
```
Continuamos con el mismo proyecto. Ya tenemos: visualizador 3D, motor del
cubo, asistente de colores con indicadores de orientación, solver
completo de 6 fases, panel de pasos, sistema de diseño y roadmap de
logros con skins.

Haz una auditoría completa del proyecto, cubriendo estas áreas:

1. Correctitud del motor y del solver: revisa `cube-engine` a fondo.
   Ejecuta (o describe cómo ejecutarías) pruebas con muchos scrambles
   aleatorios distintos para confirmar que el solver siempre termina en
   un cubo resuelto, incluyendo casos límite: cubo ya resuelto, cubo con
   alguna fase ya completa de antemano, y estados de entrada poco
   habituales.
2. Redundancia y duplicación: busca lógica repetida en varios sitios
   (por ejemplo, mapeos de color, validaciones, o cálculos de
   orientación) y consolídala en un único lugar reutilizable.
3. Arquitectura y escalabilidad: revisa si hay componentes o archivos
   demasiado grandes o que mezclan demasiadas responsabilidades, si el
   estado global (Zustand) está bien dividido, y si sería fácil añadir
   en el futuro un método de resolución alternativo (ej. F2L/CFOP) sin
   reescribir medio proyecto.
4. Rendimiento: revisa el visualizador 3D en busca de renders o cálculos
   innecesarios, geometría/materiales que se recrean cuando no deberían,
   fugas de memoria al desmontar componentes, y si el manejo de clics
   rápidos en "Anterior/Siguiente" durante una animación puede romper el
   estado.
5. Consistencia del sistema de diseño: comprueba que no queden estilos
   sueltos de versiones anteriores que no usen los tokens del paso 8, y
   que el modo oscuro cubra toda la app, incluyendo el roadmap de logros.
6. Persistencia y logros: comprueba que el guardado de logros/skins no
   pueda duplicarse ni corromperse (por ejemplo, recargando la página en
   mitad de una fase).
7. Accesibilidad: navegación por teclado, etiquetas para lectores de
   pantalla, contraste, y que el modo daltónico siga funcionando bien
   junto con las skins nuevas.

Antes de tocar nada, dame un informe claro con lo que encuentres,
agrupado por área y por gravedad (bug / redundancia / rendimiento /
accesibilidad). Después, aplica directamente las correcciones que sean
seguras y no cambien el comportamiento visible de la app. Para cualquier
cambio más grande o arriesgado (refactor de arquitectura, cambios de
comportamiento), explícamelo primero y espera mi confirmación antes de
aplicarlo.
```

**Cómo comprobar que está OK antes de seguir:**
- El informe es concreto (archivo/zona + qué falla + por qué importa), no
  genérico.
- Las correcciones "seguras" aplicadas no cambian el comportamiento que
  ya validaste en los pasos anteriores (repásalos rápido por encima).
- Los cambios grandes propuestos vienen explicados y sin aplicar todavía,
  para que decidas tú si merecen la pena.
- El solver sigue resolviendo el 100% de los cubos de prueba después de
  los cambios.

---

## Paso 13 — Corrección: skins desbloqueadas, layout de logros y guías de orientación

**Qué construye:** corrige el bug de skins usables sin haber ganado el logro, reorganiza la página de logros para no depender de scroll, y coloca las guías de orientación del configurador alrededor de la rejilla según su posición real.

**Prompt:**
```
Continuamos con el mismo proyecto. Hemos detectado varios problemas
sobre lo construido en los pasos 9, 10 y 11. Corrígelos:

1. Bug de skins desbloqueadas sin ganar el logro: revisa TODOS los sitios
   donde se pueden seleccionar o previsualizar skins (el armario de
   skins del roadmap y cualquier selector de skins en Opciones/Ajustes) y
   asegúrate de que todos leen el mismo estado real de logros/skins
   desbloqueadas (el que persiste, del paso 10), no una lista de ejemplo
   ni un estado duplicado. Cualquier skin cuyo logro no se haya completado
   debe aparecer bloqueada (atenuada, con candado) y no debe poder
   seleccionarse ni aplicarse al cubo, en ningún sitio de la app.
2. Confirma que existen las 7 skins definidas en el paso 10 (colores
   pastel, colores metálicos, cromado/espejo, neón, cristal/translúcido,
   madera o mate, y la dorada/holográfica del logro final). Si falta
   alguna o no está correctamente implementada, impleméntala.
3. Reorganiza la página de logros: en escritorio, usa dos columnas
   visibles a la vez sin necesidad de scroll para cambiar de skin:
   logros/roadmap a la izquierda, armario de skins a la derecha. En
   móvil, usa pestañas ("Logros" / "Skins") u otro patrón que permita
   cambiar de skin sin tener que desplazarse por todo el roadmap.
4. En la pantalla de Opciones/Ajustes donde también se pueden elegir
   skins, aplica el mismo criterio: las skins bloqueadas deben verse
   bloqueadas (mismo estilo que en el armario) y no ser seleccionables.
5. En el configurador de colores (paso 11), cambia la disposición de las
   5 guías de orientación (arriba, izquierda, derecha, abajo, cara de
   atrás): en vez de listarlas una debajo de otra, colócalas alrededor
   de la rejilla 3x3 de la cara según su posición real: "arriba" encima
   de la rejilla, "izquierda" a la izquierda, "derecha" a la derecha,
   "abajo" debajo de la rejilla, y "cara de atrás" justo debajo del
   indicador de "abajo" (ya que no tiene una posición física propia en
   pantalla, por no ser visible desde este ángulo).
```

**Cómo comprobar que está OK antes de seguir:**
- Con 0 logros completados, todas las skins (salvo la que viene por
  defecto, si aplica) aparecen bloqueadas en el armario Y en Opciones,
  sin excepción.
- Al completar un logro, su skin se desbloquea y pasa a verse igual y
  seleccionable en ambos sitios (armario y Opciones).
- En la página de logros, en escritorio se ven logros y skins sin hacer
  scroll; en móvil se puede cambiar de skin sin desplazarse por todo el
  roadmap.
- Las 7 skins del paso 10 existen y se pueden previsualizar/aplicar (una
  vez desbloqueadas).
- En el configurador, la guía de orientación rodea visualmente la
  rejilla de la cara (arriba/izquierda/derecha/abajo en su sitio real,
  cara de atrás debajo del de abajo), en vez de aparecer como una lista.

---

## Paso 14 — Controles del visualizador: ocultar movimientos, resetear cámara y modo manual

**Qué construye:** añade controles al visualizador y al panel de pasos para ocultar la notación, resetear la cámara, ejecutar movimientos manualmente, y descompone los movimientos dobles en movimientos individuales dentro de la solución guiada.

**Prompt:**
```
Continuamos con el mismo proyecto. Añade las siguientes mejoras al
visualizador 3D y al panel de pasos (paso 6):

1. Opción de "ocultar movimientos": un interruptor/botón que oculte la
   lista de movimientos en notación del panel lateral (por ejemplo, para
   quien quiera intentar seguir solo por la animación del cubo, o
   ponerse a prueba). Al ocultarlos, sigue mostrando en qué fase y en qué
   número de movimiento vas; solo se oculta el texto de la notación.
2. Botón para resetear la posición de la cámara del cubo 3D a su vista
   inicial, independiente de resetear el propio cubo. Debe usarse cuando
   el usuario ha rotado/movido la vista con los controles de órbita y
   quiere volver al encuadre de partida sin perder el estado del cubo.
3. Modo de ejecución manual de movimientos: añade un panel o teclado con
   los 18 movimientos posibles (U, U', U2, D, D', D2, L, L', L2, R, R',
   R2, F, F', F2, B, B', B2) que el usuario pueda pulsar en cualquier
   momento para aplicarlos manualmente sobre el cubo 3D actual, al margen
   de estar siguiendo la solución guiada. Debe reutilizar el mismo motor
   de movimientos del paso 2.
4. En la lista de movimientos que genera el solver (pasos 4 y 5) y que
   se muestra en el panel de pasos, descompón cualquier movimiento doble
   (X2, como D2, U2, R2...) en dos movimientos individuales seguidos del
   mismo tipo (ej. D2 se muestra y se ejecuta como D, D). El resultado
   final debe ser exactamente el mismo, pero cada paso del panel debe
   representar un único giro de 90°, nunca de 180° de golpe.
```

**Cómo comprobar que está OK antes de seguir:**
- El botón de ocultar movimientos oculta solo la notación, sin perder el
  progreso ni la información de fase/número de paso.
- El botón de resetear cámara devuelve la vista a su encuadre inicial sin
  tocar el estado del cubo.
- Se puede aplicar cualquiera de los 18 movimientos manualmente en
  cualquier momento y el cubo 3D responde correctamente.
- Ningún paso del panel de la solución guiada contiene ya un movimiento
  doble (X2); todos aparecen como dos giros sencillos consecutivos.

---

## Paso 15 — Iluminación en modo oscuro y orientación de la cara amarilla

**Qué construye:** corrige el tinte verde de la iluminación en modo oscuro, y fija la guía de orientación exacta para la última cara (amarilla) del configurador.

**Prompt:**
```
Continuamos con el mismo proyecto. Corrige estos dos problemas:

1. Iluminación en modo oscuro: en modo oscuro, la iluminación del
   visualizador 3D tiene un tinte verdoso no deseado. Revisa las luces
   de la escena (ambiental, direccional, etc.) y el color de fondo en
   modo oscuro, y ajústalos para conseguir una iluminación neutra
   (blanca/gris) que mantenga los colores del cubo fieles tanto en modo
   claro como en oscuro.
2. Orientación fija de la última cara (amarilla) en el configurador de
   colores (pasos 3 y 11): cuando el usuario esté rellenando la cara con
   centro amarillo (la última del asistente), la guía de orientación
   debe mostrar exactamente esto, sin calcularlo de otra forma:
   - Arriba: naranja
   - Abajo: rojo
   - Izquierda: azul
   - Derecha: verde
   - Detrás: blanco
   (la propia cara que se está rellenando, delante, es la amarilla)
   Después, revisa también la secuencia de orientaciones del resto de
   caras (blanco y las 4 laterales) para que el giro físico del cubo
   entre una pantalla y la siguiente sea lo más suave posible para quien
   lo tiene en la mano, manteniendo siempre las parejas de colores
   opuestas correctas (blanco-amarillo, rojo-naranja, azul-verde).
```

**Cómo comprobar que está OK antes de seguir:**
- En modo oscuro, la iluminación del cubo 3D es neutra, sin tinte verde,
  y los colores del cubo se distinguen bien.
- En la pantalla de la cara amarilla, los indicadores de arriba, abajo,
  izquierda, derecha y detrás muestran exactamente naranja, rojo, azul,
  verde y blanco respectivamente.
- Pasar de una pantalla de cara a la siguiente no obliga a giros bruscos
  o poco intuitivos del cubo físico.

---

## Paso 16 — Logros por tiempo y por número de resoluciones

**Qué construye:** nuevas familias de logros además de los del método (paso 10): resolver por debajo de ciertos tiempos, y resolver un número de veces determinado, cada uno con su propia recompensa.

**Prompt:**
```
Continuamos con el mismo proyecto (el sistema de logros del paso 10 ya
funciona). Añade dos nuevas familias de logros, independientes de las
6 fases:

1. Logros por tiempo: mide el tiempo transcurrido desde que el usuario
   empieza a seguir la solución guiada (paso 6) hasta que completa el
   último movimiento, y desbloquea logros al bajar de ciertos umbrales,
   por ejemplo: menos de 20 minutos, menos de 10 minutos, y menos de 5
   minutos (ajusta estos valores si crees que hay umbrales más
   razonables para alguien que está aprendiendo con el método
   principiante). El cronómetro no debe correr mientras el usuario tiene
   el panel oculto/cerrado sin estar resolviendo activamente, para que
   sea justo.
2. Logros por número de resoluciones: cuenta cuántas veces el usuario ha
   completado una resolución entera, y desbloquea logros en hitos como
   la primera vez, 5 veces y 25 veces (ajusta si lo ves necesario).

Cada nuevo logro debe desbloquear su propia skin o recompensa visual,
distinta de las del paso 10, y aparecer en el mismo roadmap de logros y
armario de skins ya construidos (pasos 9 y 10), respetando las mismas
reglas de bloqueo/desbloqueo ya corregidas en el paso 13.
```

**Cómo comprobar que está OK antes de seguir:**
- El cronómetro empieza y termina en los momentos correctos, y no cuenta
  tiempo "muerto" mientras el usuario no está resolviendo activamente.
- Resolver el cubo por debajo de los umbrales definidos desbloquea el
  logro de tiempo correspondiente, y no antes de tiempo.
- El contador de resoluciones totales es persistente y correcto tras
  recargar la página.
- Los nuevos logros aparecen en el roadmap y sus skins en el armario,
  bloqueados hasta cumplir la condición, igual que el resto.

---

## Paso 17 — Personalización de colores sin texto y modo avanzado con hex/RGB

**Qué construye:** elimina los nombres de color escritos en el resto de la app, y añade un modo de personalización con valores hexadecimales/RGB que se desbloquea solo al completar todos los logros.

**Prompt:**
```
Continuamos con el mismo proyecto. Añade estas dos mejoras relacionadas
con los colores:

1. Revisa toda la app (asistente de colores, paleta de selección de
   color, Opciones, armario de skins, roadmap) y sustituye cualquier
   nombre de color mostrado como texto ("rojo", "azul"...) por un
   recuadro/swatch de ese color, igual que ya se hizo en el paso 13 para
   las guías de orientación. Mantén el nombre solo como texto accesible
   para lectores de pantalla (aria-label), no visible en pantalla.
2. Añade un modo de personalización avanzado: cuando el usuario haya
   desbloqueado absolutamente todos los logros y skins existentes,
   desbloquea una opción adicional (distinta de elegir una skin
   predefinida) que le permita definir manualmente el color de cada una
   de las 6 caras del cubo introduciendo un valor hexadecimal o RGB, con
   una vista previa en directo sobre el cubo 3D. Deja claro en la
   interfaz que esto es una recompensa especial por completar todo,
   independiente del sistema de skins.
```

**Cómo comprobar que está OK antes de seguir:**
- No queda ningún nombre de color visible como texto en ninguna pantalla
  de la app; en su lugar hay un recuadro de ese color.
- Los lectores de pantalla siguen anunciando el nombre del color aunque
  no se vea escrito.
- El selector de color hexadecimal/RGB no aparece ni es accesible hasta
  tener el 100% de logros y skins desbloqueados.
- Una vez desbloqueado, se puede fijar un color personalizado por cara y
  se ve reflejado al instante en el cubo 3D.

---

## Paso 18 — Panel único (modo manual/guiado) y botón discreto de resetear cámara

**Qué construye:** sustituye los dos paneles simultáneos (guiado + manual) por uno solo con un switch entre ambos modos, retrasa el cálculo del solver hasta activar el modo guiado, condiciona los logros al modo manual, y convierte el botón de resetear cámara en un icono discreto.

**Prompt:**
```
Continuamos con el mismo proyecto. Corrige y reorganiza lo siguiente:

1. Botón de resetear cámara (paso 14): sustitúyelo por un icono
   discreto de flecha circular que apunta hacia sí misma (icono típico
   de "reiniciar/refrescar"), colocado a la izquierda del recuadro donde
   se muestra el cubo 3D. Debe quedar disimulado, no como un botón
   grande o llamativo.

2. Un único panel lateral, no dos: elimina la duplicidad actual entre el
   panel de la solución guiada (paso 6) y el panel de movimientos
   manuales (paso 14). Debe existir un solo panel lateral con un
   switch/interruptor arriba con dos opciones: "Manual" y "Guiado".
   - Modo Guiado: muestra el panel de resolución tal y como está hoy
     (fases, movimientos en notación, movimiento actual resaltado,
     Anterior/Siguiente, opción de ocultar movimientos del paso 14).
   - Modo Manual: muestra el teclado de los 18 movimientos para
     ejecutarlos a mano, y además, debajo, una lista con el historial de
     los movimientos que el usuario ya ha ido haciendo en este modo,
     desplazable con scroll cuando no quepan todos.

3. Cálculo del solver bajo demanda: mientras el panel esté en modo
   Manual, no calcules la solución completa. El solver solo debe
   ejecutarse cuando el usuario cambia el switch a modo Guiado, tomando
   como punto de partida el estado actual del cubo en ese momento
   (incluyendo los movimientos manuales que haya hecho antes).

4. Logros y modo guiado: esto sustituye el criterio del paso 10, que
   desbloqueaba logros solo por avanzar en el panel guiado. A partir de
   ahora, los logros (de fase, tiempo y número de resoluciones, de los
   pasos 10 y 16) solo deben poder conseguirse mientras el usuario
   resuelve el cubo en modo Manual, sin haber activado el modo Guiado
   durante ese intento. Si en algún momento de un intento se activa el
   modo Guiado, deshabilita la obtención de logros para ese intento
   (el usuario puede seguir usándolo para aprender con normalidad, ese
   intento concreto simplemente no cuenta para logros). Sigue
   detectando el progreso de cada fase directamente sobre el estado real
   del cubo (no sobre qué botones se han pulsado), para que funcione
   igual venga de donde venga cada movimiento manual.
```

**Cómo comprobar que está OK antes de seguir:**
- El icono de resetear cámara es pequeño, discreto, y está a la
  izquierda del recuadro del cubo 3D.
- Solo hay un panel lateral, con un switch claro entre "Manual" y
  "Guiado", nunca ambos a la vez.
- En modo Manual se ve el teclado de movimientos y, debajo, el historial
  scrollable de movimientos ya realizados.
- Cambiar a modo Guiado por primera vez en un intento es lo que dispara
  el cálculo de la solución, no antes.
- Si activas el modo Guiado durante un intento, ese intento deja de
  poder desbloquear logros, aunque puedas seguir usándolo con normalidad.
- Resolver el cubo enteramente en modo Manual sí desbloquea los logros
  correspondientes.

---

## Paso 19 — Separar "skins" (el cubo) de "paletas de colores" (las pegatinas)

**Qué construye:** divide el sistema de recompensas en dos categorías independientes y combinables: skins (el material/aspecto del cuerpo del cubo) y paletas de colores (los colores de las pegatinas), en vez de tratarlas como una sola cosa.

**Prompt:**
```
Continuamos con el mismo proyecto. Hasta ahora, "skins" mezclaba dos
conceptos distintos que deben separarse:

- Skin: el aspecto del cuerpo/material del cubo en sí (el plástico entre
  las pegatinas, o el cubo entero si aplica un efecto global), por
  ejemplo: madera, cromado/espejo, cristal/translúcido, mate, o
  dorada/holográfica.
- Paleta de colores (colorscheme): los colores de las 6 pegatinas del
  cubo, por ejemplo: colores pastel, colores metálicos, colores neón, o
  la personalización con hexadecimal/RGB del paso 17.

Son dos sistemas independientes y combinables entre sí: por ejemplo,
"skin Madera" con "paleta Pastel" a la vez, o "skin Cromado" con "paleta
Metálica". Reorganiza lo ya construido:

1. Reclasifica las recompensas ya definidas en los pasos 10 y 16 en
   estas dos categorías (usa la clasificación de ejemplo de arriba como
   punto de partida; ajústala si alguna encaja mejor en la otra
   categoría, mientras quede claro y coherente).
2. En el armario del roadmap de logros (paso 9) y en el selector de
   Opciones (paso 13), separa visualmente ambas categorías en dos
   secciones o pestañas: "Skins" y "Paletas de colores", cada una con su
   propio estado de bloqueo/desbloqueo independiente.
3. El usuario debe poder elegir una skin y una paleta de colores al
   mismo tiempo, de forma independiente, y ver el resultado combinado en
   el visualizador 3D.
4. Actualiza el roadmap de logros para que quede claro qué tipo de
   recompensa (skin o paleta) otorga cada logro.
```

**Cómo comprobar que está OK antes de seguir:**
- El armario y Opciones muestran "Skins" y "Paletas de colores" como dos
  secciones/pestañas independientes, cada una con sus propios
  bloqueados y desbloqueados.
- Se puede combinar cualquier skin desbloqueada con cualquier paleta de
  colores desbloqueada a la vez, y el cubo 3D refleja ambas cosas
  correctamente.
- Cada logro del roadmap indica con claridad si su recompensa es una
  skin o una paleta de colores.
- Ninguna combinación rompe la vista del cubo (por ejemplo, una skin
  translúcida con una paleta neón se siguen viendo bien juntas).

---

## Paso 20 — Insertar código en Ajustes para desbloquear logros (pruebas)

**Qué construye:** añade en Ajustes/Opciones un campo para introducir códigos que desbloqueen logros (y por tanto sus skins/paletas), pensado para pruebas internas.

**Prompt:**
```
Continuamos con el mismo proyecto. Añade en Ajustes/Opciones una sección
"Insertar código" con un campo de texto y un botón para aplicarlo, que
permita desbloquear logros manualmente para hacer pruebas (por ejemplo,
para poder ver todas las skins y paletas de colores sin tener que
resolver el cubo muchas veces).

- Define un código por cada logro individual (fase, tiempo, número de
  resoluciones) que lo desbloquee específicamente, y un código adicional
  que desbloquee todos los logros, skins y paletas de golpe.
- Al introducir un código válido, desbloquea justo lo que corresponde y
  muestra una confirmación; si el código no existe, muestra un error
  claro sin romper nada.
- Esta función es solo para pruebas: deja claro en la interfaz (por
  ejemplo, con una etiqueta "modo prueba") que no es parte de la
  experiencia normal de la app.
```

**Cómo comprobar que está OK antes de seguir:**
- Cada código definido desbloquea exactamente el logro/skin/paleta que
  le corresponde, sin afectar a los demás.
- El código "desbloquear todo" concede absolutamente todo de golpe,
  incluyendo el modo de personalización hex/RGB del paso 17.
- Un código inválido muestra un error y no cambia nada.
- Los logros desbloqueados por código se guardan igual que los
  conseguidos jugando (persisten al recargar).

---

## Paso 21 — Pantalla final al resolver el cubo, logo del header e iconos de navegación

**Qué construye:** añade una pantalla de cierre/celebración al terminar de resolver el cubo, hace que el logo del header lleve al inicio, y sustituye los botones de texto de Opciones y Logros por iconos.

**Prompt:**
```
Continuamos con el mismo proyecto. Corrige estos tres puntos:

1. Pantalla final al resolver el cubo: ahora mismo, al terminar de
   resolver el cubo (llegar al último movimiento, tanto en modo Guiado
   como en modo Manual), no pasa nada y la pantalla se queda tal cual,
   lo cual resulta soso. Añade una pantalla o superposición de cierre
   que aparezca al terminar, con:
   - Un mensaje de felicitación y una pequeña celebración visual
     (confeti o similar, reutilizando lo ya hecho en el paso 9 si aplica).
   - Un resumen breve del intento: tiempo empleado y número de
     movimientos, si ya se están registrando (pasos 14 y 16).
   - Si el intento ha desbloqueado algún logro nuevo (solo puede pasar
     en modo Manual, según el paso 18), muéstralo aquí mismo con un
     enlace directo al roadmap de logros.
   - Si el intento se ha hecho en modo Guiado (sin contar para logros),
     anima a intentarlo de nuevo en modo Manual para poder desbloquear
     logros.
   - Botones de acción claros: "Resolver otro cubo" (vuelve al
     asistente de colores del paso 3) y "Practicar de nuevo" (nuevo
     scramble aleatorio del mismo cubo, si ya existe esa función del
     paso 7, para intentarlo en modo Manual sin pasar por el asistente).

2. El logo/título de la app en el header no lleva a ningún sitio al
   pulsarlo. Haz que sea un enlace que lleve siempre al inicio de la
   página (la pantalla de entrada/visualizador principal).

3. Cambia los botones de "Opciones" y "Logros" del header/navegación por
   iconos (por ejemplo, un engranaje para Opciones y un trofeo para
   Logros), siguiendo el sistema de diseño ya definido en el paso 8.
   Añade un tooltip o etiqueta accesible con el nombre, aunque no se
   muestre el texto en pantalla.
```

**Cómo comprobar que está OK antes de seguir:**
- Al terminar de resolver el cubo (en cualquiera de los dos modos)
  aparece una pantalla/celebración clara; ya no se queda todo igual sin
  indicar nada.
- Esa pantalla ofrece al menos una forma clara de volver a empezar
  (nuevo cubo o nuevo intento).
- Si el intento desbloqueó un logro, se ve reflejado ahí mismo.
- Pulsar el logo/título del header lleva siempre al inicio desde
  cualquier pantalla de la app.
- Opciones y Logros se muestran como iconos reconocibles, con su nombre
  accesible aunque no esté escrito.
