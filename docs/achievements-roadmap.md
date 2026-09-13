# Logros y skins

El progreso real vive en el store de sesión y se persiste en `cubirubik.session.v1`. El catálogo de `src/achievements/catalog.ts` relaciona logros, recompensas y requisitos. Los logros completados son la fuente de verdad: la lista `unlockedSkins` se deriva de ellos por compatibilidad con los guardados anteriores.

| Logro | Skin |
| --- | --- |
| Cruz blanca | Pastel |
| Esquinas blancas | Metalizado |
| Segunda capa | Cromado |
| Cruz amarilla | Neón |
| Posicionar esquinas | Cristal |
| Orientar esquinas | Madera mate |
| Cubo resuelto | Dorado holográfico |

Clásico siempre está disponible. Los acabados anteriores Porcelana y Grafito se conservan como variantes adicionales de Cruz blanca y Orientar esquinas, respectivamente; también requieren ganar su logro.

## Selección y persistencia

`SkinPicker` se comparte entre el armario y Opciones. Muestra todos los acabados, su miniatura y el logro requerido; las tarjetas bloqueadas están atenuadas, tienen candado y son botones deshabilitados. Las disponibles se aplican al pulsarlas y se guardan automáticamente. La validación también se aplica en la acción de actualización, al recuperar/guardar la sesión y al renderizar el cubo. Los guardados antiguos con una skin no ganada vuelven a Clásico y conservan el cubo y sus preferencias.

Pastel cambia la paleta visual sin modificar los colores lógicos del cubo. Cristal utiliza transmisión y refracción; el acabado dorado tiene iridiscencia. Los materiales se recrean al cambiar de skin para que no se arrastren propiedades de cristal o dorado a otros acabados.

## Layout y orientación

Desde 1024 px se muestran el roadmap a la izquierda y el armario a la derecha. Los paneles pueden desplazarse de forma independiente cuando falta altura o se amplía el texto. En móvil, los botones Logros / Skins permanecen fuera del panel desplazable y permiten cambiar de vista sin recorrer el roadmap.

Las cinco referencias del configurador rodean la rejilla: arriba, izquierda, derecha, abajo y cara de atrás debajo de abajo. Los colores y nombres se calculan con la base espacial de cada cara.

## Verificación del paso 13

- `npm test`: selección bloqueada con cero logros, desbloqueo individual de las siete recompensas, persistencia, recuperación de guardados antiguos e invariantes del motor.
- `npm run build`: TypeScript, bundle y precache de PWA.
- Navegador: comprobar ambos selectores con cero logros y tras ganar uno; recargar; aplicar las siete recompensas; comprobar las dos columnas a 1024/1366/1440 px y el acceso móvil a 320/390 px; revisar las cinco referencias en las seis caras.
