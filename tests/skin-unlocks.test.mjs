import test from 'node:test'
import assert from 'node:assert/strict'
import { CUBE_SKINS } from '../.test-dist/appearance/cube-skins.js'
import { ACHIEVEMENT_ORDER, ACHIEVEMENT_SKINS, availableSkin, isSkinUnlocked, SKIN_ACHIEVEMENTS } from '../.test-dist/achievements/catalog.js'
import { achievementsReached, unlockAchievement } from '../.test-dist/achievements/progress.js'
import { createSessionData, useSessionStore } from '../.test-dist/stores/session-store.js'
import { useCubeStore } from '../.test-dist/stores/cube-store.js'
import { captureSession, decodeSession, startPersistence } from '../.test-dist/session/persistence.js'

function reset() {
  useCubeStore.getState().reset()
  useSessionStore.setState(createSessionData())
}

test('zero achievements allow only classic, even through direct selection or a forged skin list', () => {
  reset()
  for (const skin of Object.keys(CUBE_SKINS)) {
    useSessionStore.getState().update({ skin, unlockedSkins: Object.keys(CUBE_SKINS) })
    assert.equal(useSessionStore.getState().skin, 'classic')
    assert.deepEqual(useSessionStore.getState().unlockedSkins, ['classic'])
    assert.equal(isSkinUnlocked(skin, []), skin === 'classic')
    assert.equal(availableSkin(skin, []), 'classic')
  }
})

test('each earned achievement unlocks only its rewards and survives reloading', () => {
  for (const achievement of ACHIEVEMENT_ORDER) {
    reset()
    const values = new Map()
    const disk = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
    const stop = startPersistence(disk)
    const cubeBefore = useCubeStore.getState().cube
    assert.equal(unlockAchievement(achievement), true)
    assert.equal(unlockAchievement(achievement), false)
    const earned = ACHIEVEMENT_SKINS[achievement]
    assert.equal(useSessionStore.getState().skin, 'classic')
    const expected = Object.keys(CUBE_SKINS).filter(id => id === 'classic' || SKIN_ACHIEVEMENTS[id] === achievement)
    assert.deepEqual(useSessionStore.getState().unlockedSkins, expected)
    for (const skin of Object.keys(CUBE_SKINS)) {
      useSessionStore.getState().update({ skin: 'classic' })
      useSessionStore.getState().update({ skin })
      assert.equal(useSessionStore.getState().skin, expected.includes(skin) ? skin : 'classic')
    }
    useSessionStore.getState().update({ skin: earned })
    stop(); reset()
    const stopAgain = startPersistence(disk)
    assert.equal(useSessionStore.getState().skin, earned)
    assert.deepEqual(useSessionStore.getState().unlockedAchievements, [achievement])
    assert.deepEqual(useSessionStore.getState().unlockedSkins, expected)
    assert.deepEqual(useCubeStore.getState().cube, cubeBefore)
    stopAgain()
  }
})

test('old inconsistent saves recover from achievement history without losing cube or preferences', () => {
  reset()
  const saved = captureSession()
  saved.ui.theme = 'dark'
  saved.ui.skin = 'gold'
  saved.ui.unlockedSkins = Object.keys(CUBE_SKINS)
  let restored = decodeSession(JSON.stringify(saved))
  assert.equal(restored.ui.skin, 'classic')
  assert.deepEqual(restored.ui.unlockedSkins, ['classic'])
  assert.equal(restored.ui.theme, 'dark')
  assert.deepEqual(restored.cube, saved.cube)
  saved.ui.skin = 'pastel'
  saved.ui.unlockedAchievements = ['cross-white', 'cross-white', 'example']
  delete saved.ui.unlockedSkins
  restored = decodeSession(JSON.stringify(saved))
  assert.equal(restored.ui.skin, 'pastel')
  assert.deepEqual(restored.ui.unlockedAchievements, ['cross-white'])
  assert.ok(restored.ui.unlockedSkins.includes('pastel'))
  delete saved.ui.unlockedAchievements
  assert.equal(decodeSession(JSON.stringify(saved)).ui.skin, 'classic')
})

test('the seven rewards can all be applied, and removing progress revokes the current reward', () => {
  reset()
  ACHIEVEMENT_ORDER.forEach(unlockAchievement)
  const rewards = ACHIEVEMENT_ORDER.map(id => ACHIEVEMENT_SKINS[id])
  assert.equal(new Set(rewards).size, 7)
  for (const skin of rewards) {
    useSessionStore.getState().update({ skin })
    assert.equal(useSessionStore.getState().skin, skin)
  }
  useSessionStore.getState().update({ unlockedAchievements: [] })
  assert.equal(useSessionStore.getState().skin, 'classic')
  assert.deepEqual(useSessionStore.getState().unlockedSkins, ['classic'])
})

test("earning another reward keeps the explicitly selected skin", () => {
  reset()
  unlockAchievement("cross-white")
  useSessionStore.getState().update({ skin: "pastel" })
  unlockAchievement("white-corners")
  assert.equal(useSessionStore.getState().skin, "pastel")
  assert.ok(useSessionStore.getState().unlockedSkins.includes("metallic"))
})

test("loading a plan with empty phases earns nothing; rewards follow completed moves", () => {
  const plan = {
    moves: ["R", "U"],
    phases: [
      { id: "white-cross", label: "Cross", moves: [] },
      { id: "white-corners", label: "Corners", moves: ["R"] },
      { id: "second-layer", label: "Second layer", moves: [] },
      { id: "yellow-cross", label: "Yellow cross", moves: ["U"] },
      { id: "yellow-corner-permutation", label: "Position", moves: [] },
      { id: "yellow-corner-orientation", label: "Orient", moves: [] },
    ],
  }
  assert.deepEqual(achievementsReached(plan, 0, 0), [])
  assert.deepEqual(achievementsReached(plan, 1, 1), [])
  assert.deepEqual(achievementsReached(plan, 1, 0), [])
  assert.deepEqual(achievementsReached(plan, 0, 1), ["white-corners", "second-layer"])
  assert.deepEqual(achievementsReached(plan, 1, 2), ["yellow-cross", "yellow-corners", "orient-corners", "solved"])
  const solved = { moves: [], phases: plan.phases.map(phase => ({ ...phase, moves: [] })) }
  assert.deepEqual(achievementsReached(solved, 0, 0), [])
})
