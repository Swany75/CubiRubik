import type { Color, Face } from '../../cube-engine'

export const COLORS: Record<Color, string> = { white: '#f8faf7', yellow: '#ffd500', red: '#d92c35', orange: '#ff7a16', green: '#009e60', blue: '#005acb' }
export const COLOR_NAMES: Record<Color, string> = { white: 'blanco', yellow: 'amarillo', red: 'rojo', orange: 'naranja', green: 'verde', blue: 'azul' }
export const FACE_NAMES: Record<Face, string> = { U: 'blanca', D: 'amarilla', F: 'verde', B: 'azul', L: 'naranja', R: 'roja' }
export const TOP_CENTER: Record<Face, Color> = { U: 'blue', F: 'white', R: 'white', B: 'white', L: 'white', D: 'green' }

export const COLOR_SYMBOLS: Record<Color, string> = { white: '●', yellow: '▲', red: '■', orange: '◆', green: '+', blue: '×' }
