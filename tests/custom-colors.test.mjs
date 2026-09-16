import test from 'node:test'
import assert from 'node:assert/strict'
import { canCustomize, parseCustomColor, normalizeAppearance, displayStickerColor } from '../.test-dist/appearance/custom-colors.js'
import { ALL_ACHIEVEMENT_ORDER, ACHIEVEMENT_ORDER } from '../.test-dist/achievements/catalog.js'
import { CUBE_SKINS } from '../.test-dist/appearance/cube-skins.js'
import { COLORS } from '../.test-dist/components/cube/colors.js'
import { createSessionData, useSessionStore } from '../.test-dist/stores/session-store.js'
import { useCubeStore } from '../.test-dist/stores/cube-store.js'
import { captureSession, decodeSession, startPersistence } from '../.test-dist/session/persistence.js'
import { applyMove, createSolvedCube } from '../.test-dist/cube-engine/index.js'

const reset = () => { useCubeStore.getState().reset(); useSessionStore.setState(createSessionData()) }

test('customization requires every method, time and count achievement and every derived skin', () => {
  assert.equal(canCustomize([]), false)
  assert.equal(canCustomize(ACHIEVEMENT_ORDER), false)
  for (const missing of ALL_ACHIEVEMENT_ORDER) {
    reset()
    const achievements = ALL_ACHIEVEMENT_ORDER.filter(id => id !== missing)
    assert.equal(canCustomize(achievements), false, missing)
    useSessionStore.getState().update({ unlockedAchievements: achievements, unlockedSkins: Object.keys(CUBE_SKINS), appearanceMode: 'custom', customColors: { ...COLORS, white: '#123456' } })
    assert.equal(useSessionStore.getState().appearanceMode, 'skin')
    assert.deepEqual(useSessionStore.getState().customColors, COLORS)
  }
  assert.equal(canCustomize(ALL_ACHIEVEMENT_ORDER), true)
  useSessionStore.getState().update({ unlockedAchievements: [...ALL_ACHIEVEMENT_ORDER], appearanceMode: 'custom' })
  assert.equal(useSessionStore.getState().appearanceMode, 'custom')
  assert.equal(useSessionStore.getState().unlockedSkins.length, Object.keys(CUBE_SKINS).length)
})

test('hex and integer RGB are normalized; malformed, alpha, named and out-of-range colors are rejected', () => {
  for (const [value, expected] of [[' #AbC ', '#aabbcc'], ['#00FFaA', '#00ffaa'], ['rgb(0, 128, 255)', '#0080ff'], ['RGB(255,0,1)', '#ff0001'], ['#000', '#000000']]) assert.equal(parseCustomColor(value), expected)
  for (const value of ['', null, {}, 'white', 'var(--accent)', '#abcd', '#11223344', '#xyz', 'rgb(256, 0, 0)', 'rgb(-1,0,0)', 'rgb(1.5,0,0)', 'rgba(0,0,0,0)', 'rgb(100%,0%,0%)']) assert.equal(parseCustomColor(value), null)
})

test('personal palettes survive reloads and skin changes without changing the cube or the solution cursor', () => {
  reset()
  const values = new Map()
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
  const stop = startPersistence(storage)
  const cube = applyMove(createSolvedCube(), 'R')
  useCubeStore.getState().loadCube(cube)
  const plan = { moves: ["R'"], phases: [{ id: 'white-cross', label: 'Cruz blanca', moves: ["R'"] }] }
  useCubeStore.getState().installSolution(plan, useCubeStore.getState().revision)
  const colors = { white: '#123456', yellow: '#000000', red: '#abcdef', orange: '#111111', green: '#227799', blue: '#ffffff' }
  useSessionStore.getState().update({ unlockedAchievements: [...ALL_ACHIEVEMENT_ORDER], customColors: colors, skin: 'pastel', appearanceMode: 'custom' })
  useSessionStore.getState().update({ skin: 'chrome', appearanceMode: 'skin' })
  assert.deepEqual(useSessionStore.getState().customColors, colors)
  useSessionStore.getState().update({ appearanceMode: 'custom' })
  stop(); reset()
  const stopAgain = startPersistence(storage)
  assert.equal(useSessionStore.getState().appearanceMode, 'custom')
  assert.deepEqual(useSessionStore.getState().customColors, colors)
  assert.equal(useSessionStore.getState().skin, 'chrome')
  assert.deepEqual(useCubeStore.getState().cube, cube)
  assert.deepEqual(useCubeStore.getState().solution, plan)
  assert.equal(useCubeStore.getState().cursor, 0)
  for (const face of Object.keys(cube)) for (const color of cube[face]) assert.equal(displayStickerColor(color, 'pastel', 'custom', colors), colors[color])
  assert.equal(displayStickerColor('white', 'pastel', 'skin', colors), CUBE_SKINS.pastel.stickerColors.white)
  stopAgain()
})

test('old, malformed and locked saves recover safe appearance without discarding valid cube progress', () => {
  reset()
  const saved = captureSession()
  delete saved.ui.appearanceMode
  delete saved.ui.customColors
  assert.equal(decodeSession(JSON.stringify(saved)).ui.appearanceMode, 'skin')
  saved.ui.appearanceMode = 'custom'
  saved.ui.customColors = { ...COLORS, white: '#123456' }
  saved.ui.unlockedSkins = Object.keys(CUBE_SKINS)
  assert.equal(decodeSession(JSON.stringify(saved)).ui.appearanceMode, 'skin')
  saved.ui.unlockedAchievements = [...ALL_ACHIEVEMENT_ORDER]
  saved.ui.customColors = { white: 'rgb(0, 128, 255)', yellow: 'invalid', blue: 123 }
  const restored = decodeSession(JSON.stringify(saved))
  assert.equal(restored.ui.appearanceMode, 'custom')
  assert.equal(restored.ui.customColors.white, '#0080ff')
  assert.equal(restored.ui.customColors.yellow, COLORS.yellow)
  assert.equal(restored.ui.customColors.blue, COLORS.blue)
  assert.deepEqual(restored.cube, saved.cube)
  assert.equal(normalizeAppearance('custom', COLORS, []).appearanceMode, 'skin')
  useSessionStore.getState().update({ unlockedAchievements: [...ALL_ACHIEVEMENT_ORDER], appearanceMode: 'custom' })
  useSessionStore.getState().update({ unlockedAchievements: [] })
  assert.equal(useSessionStore.getState().appearanceMode, 'skin')
})
