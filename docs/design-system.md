# Sistema de diseño de CubiRubik

Esta guía describe el lenguaje visual aplicado a toda la app. La referencia interactiva está disponible en **Opciones → Ver sistema de diseño**.

## Principios

1. **Claridad:** una superficie tiene una acción principal. Los estados se expresan con texto, icono o forma además del color.
2. **Respeto por el contenido:** el cubo es el protagonista; la interfaz usa una paleta semántica neutra y azul accesible. La paleta funcional del cubo vive separada en `cube/colors.ts`.
3. **Profundidad contenida:** superficies elevadas, bordes finos y sombras suaves sustituyen a decoraciones pesadas.
4. **Movimiento con propósito:** la curva `standard` (`cubic-bezier(0.2, 0, 0, 1)`) y las duraciones rápida (160 ms), media (320 ms) y lenta (480 ms) coordinan controles, modal y giros.
5. **Accesibilidad:** texto AA (4.5:1), controles no textuales 3:1, foco de teclado de 3 px, estados `aria-*`, navegación por teclado y `prefers-reduced-motion`.

## Tokens

La fuente de verdad es `src/design-system/tokens.json`. `npm run tokens` genera `tokens.css`, `tokens.ts` y `public/design-tokens.json`; la app importa el CSS generado en `main.tsx`. No añadas colores, radios, sombras o duraciones nuevos sin actualizar el JSON.

- **Grid:** 12 columnas, gutter 16 px, ancho máximo 1520 px.
- **Espacio:** escala en múltiplos de 8 px (`space-1` = 8, `space-2` = 16, …).
- **Radios:** 8, 16, 24 px y pill.
- **Tipografía:** nueve niveles `caption`, `footnote`, `subheadline`, `body`, `headline`, `title3`, `title2`, `title1`, `display`; familia `-apple-system`, `BlinkMacSystemFont`, `SF Pro Text` y fallback del sistema. La notación usa `ui-monospace`.
- **Color:** `accent`, `success`, `error`, `warning`, `info`, `ink`, `muted`, superficie, borde y foco tienen valores claros y oscuros con contraste AA. Los seis colores de las pegatinas no se reutilizan como mensajes de interfaz.

## Componentes y anatomía

La referencia visual enumera 34 componentes: visualizador 3D, rejilla de cara, paleta de color, indicador de progreso, tarjeta de fase, chip de movimiento, panel lateral, botones primario/secundario/terciario, diálogo, confirmación, validación, banner, tooltip, toggle, selector segmentado, radio card, checkbox, select, campo, badge, avatar, icon button, step indicator, skeleton, empty, success, error, scrubber, progressive disclosure, toast, tabla y código.

Cada componente conserva etiqueta accesible, foco, estado deshabilitado, feedback de error y soporte de tema. Un chip anuncia su índice y notación; el visor anuncia cómo rotar, acercar y desplazar.

## Patrones de uso

- Validación: marca el campo afectado y explica cómo corregirlo; nunca dependas solo del rojo.
- Progreso: número actual y total, barra nativa y estado textual.
- Modal: usa `dialog.showModal()`, foco en título/cierre y cierre explícito; no anides diálogos.
- Reproducción: pausa al cambiar de pestaña, deshabilita navegación manual mientras corre y respeta reducción de movimiento.
- Panel: la ocultación es reversible y no desmonta el estado del cubo.
- Tema: cambia `data-theme` en `html`; los tokens semánticos se actualizan en una sola operación.

## Do / don't

| Do | Don't |
| --- | --- |
| Usa `var(--ink)`, `var(--surface)` y `var(--accent)` | No uses hex de interfaz en componentes nuevos |
| Conserva un múltiplo de 8 px | No introduzcas medidas sueltas sin razón documentada |
| Añade texto y `aria-label` a estados | No comuniques un estado únicamente con color |
| Usa la paleta cube solo para pegatinas | No uses amarillo/rojo del cubo como warning/error |
| Respeta `useReducedMotion` | No fuerces una animación larga o un autoplay |

## Guía para desarrollo

Importa los tokens o clases `.type-*` en lugar de duplicar valores. Para un nuevo componente:

1. Define anatomía y estados (default, hover, focus, disabled, error, dark).
2. Elige tokens semánticos y un múltiplo de 8 para espacio.
3. Añade etiqueta, foco y alternativa textual.
4. Prueba claro/oscuro y `prefers-reduced-motion`.
5. Añade el componente al catálogo de `DesignSystemShowcase` y a esta guía.
6. Ejecuta `npm run tokens`, `npm run build` y `npm test`.

El contrato para futuros métodos vive en `cube-engine/methods.ts`; añadir CFOP no requiere rediseñar el panel.
