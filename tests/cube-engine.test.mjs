import test from 'node:test'
import assert from 'node:assert/strict'
import { FACES, MOVES, createSolvedCube, applyMove, applyMoves, inverseMove, isSolved, generateScramble } from '../.test-dist/cube-engine/index.js'
import { useCubeStore } from '../.test-dist/stores/cube-store.js'

const labeled = () => Object.fromEntries(FACES.map(face => [face, Array.from({ length: 9 }, (_, i) => `${face}${i}`)]))
const top = [0, 1, 2], bottom = [6, 7, 8], left = [0, 3, 6], right = [2, 5, 8]
const reversed = a => [...a].reverse()
// Independent reference: destination face/strip <- source face/strip.
const transfers = {
  U: [['F', top, 'R', top], ['R', top, 'B', top], ['B', top, 'L', top], ['L', top, 'F', top]],
  D: [['F', bottom, 'L', bottom], ['L', bottom, 'B', bottom], ['B', bottom, 'R', bottom], ['R', bottom, 'F', bottom]],
  R: [['U', right, 'F', right], ['F', right, 'D', right], ['D', right, 'B', reversed(left)], ['B', left, 'U', reversed(right)]],
  L: [['U', left, 'B', reversed(right)], ['F', left, 'U', left], ['D', left, 'F', left], ['B', right, 'D', reversed(left)]],
  F: [['U', bottom, 'L', reversed(right)], ['R', left, 'U', bottom], ['D', top, 'R', reversed(left)], ['L', right, 'D', top]],
  B: [['U', top, 'R', right], ['L', left, 'U', reversed(top)], ['D', bottom, 'L', left], ['R', right, 'D', reversed(bottom)]],
}

for (const face of FACES) {
  test(`${face}: clockwise face and all neighboring stickers match reference`, () => {
    const state = labeled(), expected = structuredClone(state)
    expected[face] = [6, 3, 0, 7, 4, 1, 8, 5, 2].map(i => state[face][i])
    for (const [target, indices, source, sourceIndices] of transfers[face]) {
      indices.forEach((index, i) => { expected[target][index] = state[source][sourceIndices[i]] })
    }
    assert.deepEqual(applyMove(state, face), expected)
  })
  test(`${face}: four turns, double turn and inverse semantics`, () => {
    const state = labeled()
    assert.deepEqual(applyMoves(state, [face, face, face, face]), state)
    assert.deepEqual(applyMove(state, `${face}2`), applyMoves(state, [face, face]))
    assert.deepEqual(applyMove(state, `${face}'`), applyMoves(state, [face, face, face]))
  })
}

for (const move of MOVES) test(`${move}: inverse, immutability, centers and sticker conservation`, () => {
  const state = labeled()
  Object.values(state).forEach(Object.freeze)
  Object.freeze(state)
  const next = applyMove(state, move)
  assert.deepEqual(applyMove(next, inverseMove(move)), state)
  assert.deepEqual(Object.values(next).flat().sort(), Object.values(state).flat().sort())
  for (const face of FACES) {
    assert.equal(next[face][4], state[face][4])
    assert.notEqual(next[face], state[face])
  }
})

test('six repetitions of R U R′ U′ restore every sticker', () => {
  const state = labeled()
  assert.deepEqual(applyMoves(state, Array(6).fill(['R', 'U', "R'", "U'"]).flat()), state)
})

test('scrambles preserve color counts and reverse exactly', () => {
  for (let i = 0; i < 50; i++) {
    const sequence = generateScramble()
    assert.equal(sequence.length, 20)
    sequence.forEach((move, i) => {
      assert.ok(MOVES.includes(move))
      if (i) assert.notEqual(move[0], sequence[i - 1][0])
    })
    const state = applyMoves(createSolvedCube(), sequence)
    assert.deepEqual(Object.values(state).flat().sort(), Object.values(createSolvedCube()).flat().sort())
    assert.deepEqual(applyMoves(state, [...sequence].reverse().map(inverseMove)), createSolvedCube())
  }
  assert.deepEqual(generateScramble(0), [])
  assert.throws(() => generateScramble(-1))
  assert.throws(() => generateScramble(1.5))
})

test('invalid notation rejected without changing state', () => {
  const cube = createSolvedCube()
  for (const move of ['r', 'Rw', 'R3', '', ' R', 'R U', 'X']) assert.throws(() => applyMove(cube, move))
  assert.ok(isSolved(cube))
})

test('animation queue commits once, in order, and supports rapid input', () => {
  useCubeStore.getState().reset()
  useCubeStore.getState().enqueue(['R', 'U'])
  const firstId = useCubeStore.getState().active.id
  assert.ok(isSolved(useCubeStore.getState().cube))
  useCubeStore.getState().enqueue(["U'", "R'"])
  useCubeStore.getState().finishMove(firstId)
  assert.deepEqual(useCubeStore.getState().cube, applyMove(createSolvedCube(), 'R'))
  useCubeStore.getState().finishMove(firstId)
  assert.equal(useCubeStore.getState().active.move, 'U')
  while (useCubeStore.getState().active) useCubeStore.getState().finishMove(useCubeStore.getState().active.id)
  assert.ok(isSolved(useCubeStore.getState().cube))
  assert.deepEqual(useCubeStore.getState().queue, [])
})

test('reset cancels active scramble and ignores stale animation callbacks', () => {
  useCubeStore.getState().scramble()
  assert.equal(useCubeStore.getState().scrambleSequence.length, 20)
  const oldId = useCubeStore.getState().active.id
  useCubeStore.getState().reset()
  useCubeStore.getState().enqueue(['F'])
  useCubeStore.getState().finishMove(oldId)
  assert.equal(useCubeStore.getState().active.move, 'F')
  assert.ok(isSolved(useCubeStore.getState().cube))
  useCubeStore.getState().reset()
  assert.deepEqual(useCubeStore.getState().queue, [])
  assert.deepEqual(useCubeStore.getState().scrambleSequence, [])
})
