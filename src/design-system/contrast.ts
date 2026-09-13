import { tokens } from './tokens.ts'
export function luminance(hex: string) {
  const rgb = hex.replace('#', '').match(/../g)!.map(channel => {
    const value = parseInt(channel, 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722
}
export function contrastRatio(a: string, b: string) {
  const x = luminance(a), y = luminance(b)
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}
export function stickerInk(color: string) {
  const { symbolLight, symbolDark } = tokens.cube
  return contrastRatio(color, symbolLight) > contrastRatio(color, symbolDark) ? symbolLight : symbolDark
}
