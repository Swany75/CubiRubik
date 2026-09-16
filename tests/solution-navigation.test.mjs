import test from 'node:test'
import assert from 'node:assert/strict'
import { useCubeStore } from '../.test-dist/stores/cube-store.js'
import { applyMoves, createSolvedCube, inverseMove } from '../.test-dist/cube-engine/index.js'
import { solveCube } from '../.test-dist/cube-engine/last-layer.js'
import { guidedPlan } from '../.test-dist/cube-engine/guided-plan.js'

const initial = applyMoves(createSolvedCube(), ['R', 'F2', 'D', "L'"])
const plan = guidedPlan(solveCube(initial))
const state = () => useCubeStore.getState()
const finish = () => state().finishMove(state().active.id)
function start(cube = initial) {
  state().loadCube(cube)
  const solution = solveCube(cube)
  assert.equal(state().installSolution(solution, state().revision), true)
  return solution
}

test('every forward/backward prefix exactly matches the engine, through all six phases', () => {
  start()
  for (let i = 0; i < plan.moves.length; i++) {
    state().nextStep()
    assert.equal(state().cursor, i)
    assert.equal(state().active.move, plan.moves[i])
    finish()
    assert.equal(state().cursor, i + 1)
    assert.deepEqual(state().cube, applyMoves(initial, plan.moves.slice(0, i + 1)))
  }
  assert.deepEqual(state().cube, createSolvedCube())
  state().nextStep(); assert.equal(state().active, null)
  for (let i = plan.moves.length; i > 0; i--) {
    state().previousStep()
    assert.equal(state().active.move, inverseMove(plan.moves[i - 1]))
    assert.equal(state().cursor, i)
    finish()
    assert.equal(state().cursor, i - 1)
    assert.deepEqual(state().cube, applyMoves(initial, plan.moves.slice(0, i - 1)))
  }
  assert.deepEqual(state().cube, initial)
  state().previousStep(); assert.equal(state().active, null)
})

test('rapid clicks do not enqueue extra moves; duplicate completion is ignored', () => {
  start()
  state().nextStep()
  const id = state().active.id
  for (let i = 0; i < 20; i++) { state().nextStep(); state().previousStep() }
  assert.equal(state().active.id, id)
  assert.deepEqual(state().queue, [])
  finish(); state().finishMove(id)
  assert.equal(state().cursor, 1)
  for (let i = 0; i < 15; i++) {
    state().previousStep(); finish()
    assert.deepEqual(state().cube, initial)
    state().nextStep(); finish()
    assert.deepEqual(state().cube, applyMoves(initial, [plan.moves[0]]))
  }
})

test('reset during either direction clears plan, pointer and callbacks', () => {
  for (const backwards of [false, true]) {
    start(); state().nextStep(); finish()
    if (backwards) state().previousStep(); else state().nextStep()
    const id = state().active.id
    state().reset(); state().finishMove(id)
    assert.equal(state().solution, null)
    assert.equal(state().cursor, 0)
    assert.equal(state().stepTarget, null)
    assert.equal(state().active, null)
    assert.deepEqual(state().cube, createSolvedCube())
  }
})

test('late worker results cannot replace a restarted session; plans are copied', () => {
  start()
  const revision = state().revision
  state().reset()
  assert.equal(state().installSolution(plan, revision), false)
  assert.equal(state().solution, null)
  const copy = start()
  copy.moves.reverse()
  assert.deepEqual(state().solution.moves, plan.moves)
})

test('a solved initial cube retains six empty sections and disables navigation', () => {
  start(createSolvedCube())
  assert.equal(state().solution.phases.length, 6)
  assert.ok(state().solution.phases.every(phase => phase.moves.length === 0))
  state().nextStep(); state().previousStep()
  assert.equal(state().active, null)
  assert.equal(state().cursor, 0)
})
