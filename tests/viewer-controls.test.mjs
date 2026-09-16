import test from 'node:test'
import assert from 'node:assert/strict'
import { MOVES, applyMoves, createSolvedCube, inverseMove, isSolved } from '../.test-dist/cube-engine/index.js'
import { guidedPlan, quarterTurns } from '../.test-dist/cube-engine/guided-plan.js'
import { solveWithMethod } from '../.test-dist/cube-engine/method-registry.js'
import { useCubeStore } from '../.test-dist/stores/cube-store.js'
import { useSessionStore, createSessionData } from '../.test-dist/stores/session-store.js'
import { captureSession, decodeSession } from '../.test-dist/session/persistence.js'
import { achievementsReached } from '../.test-dist/achievements/progress.js'

const state = () => useCubeStore.getState()
const finish = () => state().finishMove(state().active.id)
const manual = move => useSessionStore.getState().manualMove(move)
const solved = createSolvedCube()

test('all 18 moves remain valid manually; rapid queued clicks execute exactly once in order', () => {
  for (const move of MOVES) {
    state().reset()
    manual(move)
    assert.equal(state().active.move, move)
    finish()
    assert.deepEqual(state().cube, applyMoves(solved, [move]))
    manual(inverseMove(move)); finish()
    assert.deepEqual(state().cube, solved)
  }
  state().reset()
  MOVES.forEach(manual)
  const staleId = state().active.id
  while (state().active) finish()
  state().finishMove(staleId)
  assert.deepEqual(state().cube, applyMoves(solved, MOVES))
  assert.deepEqual(state().queue, [])
})

test('manual input during forward/backward guidance pauses, preserves in-flight turn and invalidates the plan', () => {
  for (const backwards of [false, true]) {
    state().loadCube(applyMoves(solved, ['R2', 'F', 'D']))
    const plan = solveWithMethod(state().cube, 'beginner')
    state().installSolution(plan, state().revision)
    if (backwards) { state().nextStep(); finish(); state().previousStep() }
    else state().nextStep()
    const before = state().cube, turn = state().active.move, oldRevision = state().revision
    useSessionStore.setState({ playing: true })
    manual('F2'); manual("U'")
    assert.equal(useSessionStore.getState().playing, false)
    assert.equal(state().solution, null)
    assert.equal(state().stepTarget, null)
    state().nextStep(); state().previousStep()
    while (state().active) finish()
    assert.deepEqual(state().cube, applyMoves(before, [turn, 'F2', "U'"]))
    assert.equal(state().cursor, 0)
    assert.equal(state().installSolution(plan, oldRevision), false)
    const recalculated = solveWithMethod(state().cube, 'beginner')
    assert.ok(isSolved(applyMoves(state().cube, recalculated.moves)))
    assert.ok(recalculated.moves.every(move => !move.includes('2')))
  }
})

test('half turns split inside phases, retaining boundaries, rewards and engine equivalence', () => {
  const original = { phases: [
    { id: 'white-cross', label: 'Cruz blanca', moves: ['R2'], pattern: 'test' },
    { id: 'white-corners', label: 'Esquinas blancas', moves: ['U2', "F'"] },
    { id: 'second-layer', label: 'Segunda capa', moves: [] },
  ], moves: ['R2', 'U2', "F'"] }
  const plan = guidedPlan(original)
  assert.deepEqual(plan.moves, ['R', 'R', 'U', 'U', "F'"])
  assert.deepEqual(plan.phases.flatMap(phase => phase.moves), plan.moves)
  assert.deepEqual(plan.phases[2].moves, [])
  assert.equal(plan.phases[0].pattern, 'test')
  assert.deepEqual(guidedPlan(plan), plan)
  assert.deepEqual(achievementsReached(plan, 0, 1), [])
  assert.deepEqual(achievementsReached(plan, 1, 2), ['cross-white'])
  assert.deepEqual(applyMoves(solved, plan.moves), applyMoves(solved, original.moves))
  assert.deepEqual(applyMoves(solved, quarterTurns(MOVES)), applyMoves(solved, MOVES))
  assert.deepEqual(original.moves, ['R2', 'U2', "F'"])
})

test('old saved half-turn plans migrate cursor and phases without altering the cube, including mid-pair reload', () => {
  state().reset()
  useSessionStore.setState(createSessionData())
  const moves = ['R2', 'U2', "F'"]
  const initial = applyMoves(solved, moves.toReversed().map(inverseMove))
  for (let cursor = 0; cursor <= moves.length; cursor++) {
    const saved = captureSession()
    delete saved.ui.hideMoves
    saved.solution = { moves, phases: [{ id: 'white-cross', label: 'Cruz blanca', moves }] }
    saved.cursor = cursor
    saved.cube = applyMoves(initial, moves.slice(0, cursor))
    const restored = decodeSession(JSON.stringify(saved))
    assert.ok(restored)
    assert.equal(restored.ui.hideMoves, false)
    assert.equal(restored.cursor, quarterTurns(moves.slice(0, cursor)).length)
    assert.deepEqual(restored.cube, saved.cube)
    assert.ok(isSolved(applyMoves(restored.cube, restored.solution.moves.slice(restored.cursor))))
  }
  state().loadCube(applyMoves(solved, ['R2']))
  state().installSolution({ moves: ['R2'], phases: [{ id: 'white-cross', label: 'Cruz blanca', moves: ['R2'] }] }, state().revision)
  useSessionStore.getState().update({ hideMoves: true })
  state().nextStep(); finish(); state().nextStep()
  const restored = decodeSession(JSON.stringify(captureSession()))
  assert.equal(restored.cursor, 1)
  assert.equal(restored.ui.hideMoves, true)
  assert.deepEqual(restored.solution.moves, ['R', 'R'])
  assert.ok(isSolved(applyMoves(restored.cube, restored.solution.moves.slice(restored.cursor))))
})
