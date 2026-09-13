import test from 'node:test'
import assert from 'node:assert/strict'
import { applyMoves, createSolvedCube, isSolved } from '../.test-dist/cube-engine/index.js'
import { solveWithMethod } from '../.test-dist/cube-engine/method-registry.js'
import { useCubeStore } from '../.test-dist/stores/cube-store.js'
import { createSessionData, useSessionStore } from '../.test-dist/stores/session-store.js'
import { captureSession, decodeSession, SESSION_KEY, startPersistence } from '../.test-dist/session/persistence.js'
import { paintSticker } from '../.test-dist/cube-engine/input.js'

function reset() {
  useCubeStore.getState().reset()
  useSessionStore.setState({ ...createSessionData(), playing: false, storageStatus: 'saved' })
}
function storage() {
  const values = new Map()
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
}
test('draft, selected face, preferences and panel survive a new session', () => {
  reset()
  const disk = storage(), stop = startPersistence(disk)
  const draft = paintSticker(createSessionData().draft, 'B', 2, 'green')
  useSessionStore.getState().update({ draft, step: 3, selected: 'blue', symbols: true, theme: 'dark', speed: 2, panelOpen: false, guideSeen: true })
  stop(); reset()
  const stopAgain = startPersistence(disk)
  assert.deepEqual(useSessionStore.getState().draft, draft)
  assert.equal(useSessionStore.getState().step, 3)
  assert.equal(useSessionStore.getState().theme, 'dark')
  assert.equal(useSessionStore.getState().symbols, true)
  assert.equal(useSessionStore.getState().panelOpen, false)
  assert.equal(useSessionStore.getState().speed, 2)
  stopAgain()
})
test('reload during forward or backward animation restores only committed cube and cursor, paused', () => {
  for (const direction of [1, -1]) {
    reset()
    const disk = storage(), stop = startPersistence(disk)
    const initial = applyMoves(createSolvedCube(), ['R', 'U', 'F2'])
    useCubeStore.getState().loadCube(initial)
    const plan = solveWithMethod(initial, 'beginner')
    useCubeStore.getState().installSolution(plan, useCubeStore.getState().revision)
    useSessionStore.getState().update({ resolving: true })
    useCubeStore.getState().nextStep()
    useCubeStore.getState().finishMove(useCubeStore.getState().active.id)
    const committed = captureSession()
    useSessionStore.setState({ playing: true })
    if (direction === 1) useCubeStore.getState().nextStep()
    else useCubeStore.getState().previousStep()
    stop(); reset()
    const stopAgain = startPersistence(disk)
    assert.deepEqual(useCubeStore.getState().cube, committed.cube)
    assert.equal(useCubeStore.getState().cursor, committed.cursor)
    assert.equal(useCubeStore.getState().active, null)
    assert.equal(useSessionStore.getState().playing, false)
    useCubeStore.getState().previousStep()
    useCubeStore.getState().finishMove(useCubeStore.getState().active.id)
    assert.deepEqual(useCubeStore.getState().cube, initial)
    stopAgain()
  }
})
test('malformed, incompatible and inconsistent saved sessions are rejected safely', () => {
  reset()
  assert.equal(decodeSession('{'), null)
  const saved = captureSession()
  for (const mutate of [
    data => { data.version = 9 },
    data => { data.ui.step = 9 },
    data => { data.ui.speed = -1 },
    data => { data.ui.draft.U = [] },
    data => { data.ui.methodId = 'CFOP' },
    data => { data.cursor = 1 },
    data => { data.solution = { moves: ['R'], phases: [{ id: 'x', label: 'x', moves: ['R'] }] } },
  ]) {
    const broken = structuredClone(saved); mutate(broken)
    assert.equal(decodeSession(JSON.stringify(broken)), null)
  }
  const injected = { ...saved, ui: { ...saved.ui, update: 'not a function' } }
  assert.equal(Object.hasOwn(decodeSession(JSON.stringify(injected)).ui, 'update'), false)
  const disk = storage(); disk.setItem(SESSION_KEY, 'invalid')
  const stop = startPersistence(disk)
  assert.equal(useSessionStore.getState().storageStatus, 'recovered')
  stop()
})
test('unavailable browser storage does not interrupt editing or movement', () => {
  reset()
  const stop = startPersistence({ getItem() { throw new Error('blocked') }, setItem() { throw new Error('quota') } })
  assert.equal(useSessionStore.getState().storageStatus, 'unavailable')
  useSessionStore.getState().update({ step: 2 })
  useCubeStore.getState().enqueue(['R'])
  useCubeStore.getState().finishMove(useCubeStore.getState().active.id)
  assert.equal(useSessionStore.getState().step, 2)
  assert.equal(isSolved(useCubeStore.getState().cube), false)
  stop()
})
test('method registry preserves engine invariants and rejects unavailable methods', () => {
  const cube = applyMoves(createSolvedCube(), ['R2', 'F', 'D'])
  const plan = solveWithMethod(cube, 'beginner')
  assert.deepEqual(plan.phases.flatMap(phase => phase.moves), plan.moves)
  assert.equal(isSolved(applyMoves(cube, plan.moves)), true)
  assert.throws(() => solveWithMethod(cube, 'cfop'), /no disponible/)
  assert.throws(() => solveWithMethod(cube, 'toString'), /no disponible/)
})

test('skins persist without changing the cube; old and unknown skins migrate to classic', () => {
  reset()
  const initial = applyMoves(createSolvedCube(), ['R', 'F2', 'U'])
  useCubeStore.getState().loadCube(initial)
  const plan = solveWithMethod(initial, 'beginner')
  useCubeStore.getState().installSolution(plan, useCubeStore.getState().revision)
  useCubeStore.getState().nextStep()
  useCubeStore.getState().finishMove(useCubeStore.getState().active.id)
  useSessionStore.getState().update({ resolving: true, unlockedAchievements: ['second-layer'], skin: 'chrome' })
  const saved = captureSession()
  assert.equal(decodeSession(JSON.stringify(saved)).ui.skin, 'chrome')
  for (const skin of [undefined, 'unknown', 'toString']) {
    const previous = structuredClone(saved)
    previous.ui.skin = skin
    const restored = decodeSession(JSON.stringify(previous))
    assert.equal(restored.ui.skin, 'classic')
    assert.deepEqual(restored.cube, saved.cube)
    assert.deepEqual(restored.solution, saved.solution)
    assert.equal(restored.cursor, 1)
  }
})
