import test from 'node:test'
import assert from 'node:assert/strict'
import { FACES, FACE_COLORS, createSolvedCube, applyMoves } from '../.test-dist/cube-engine/index.js'
import { countEditableColors, createCubeDraft, paintSticker, validateCubeInput, INPUT_ORDER } from '../.test-dist/cube-engine/input.js'
import { useCubeStore } from '../.test-dist/stores/cube-store.js'

test('draft starts empty except six unique fixed centers; order starts white and ends yellow', () => {
  const draft = createCubeDraft()
  assert.equal(Object.values(draft).flat().filter(Boolean).length, 6)
  assert.deepEqual(INPUT_ORDER, ['U', 'F', 'R', 'B', 'L', 'D'])
  for (const face of FACES) {
    assert.equal(draft[face][4], FACE_COLORS[face])
    assert.equal(paintSticker(draft, face, 4, 'red'), draft)
  }
})

test('painting is immutable and retains other faces and previous stickers', () => {
  const initial = createCubeDraft()
  const first = paintSticker(initial, 'U', 0, 'green')
  const second = paintSticker(first, 'F', 8, 'red')
  const third = paintSticker(second, 'U', 1, 'blue')
  assert.equal(initial.U[0], null)
  assert.equal(third.U[0], 'green')
  assert.equal(third.U[1], 'blue')
  assert.equal(third.F[8], 'red')
})

test('eight editable stickers per color globally; erasing and recoloring release capacity', () => {
  for (const color of Object.values(FACE_COLORS)) {
    let draft = createCubeDraft()
    const positions = [['U', 0], ['U', 1], ['F', 0], ['F', 1], ['R', 0], ['B', 0], ['L', 0], ['D', 0]]
    for (const [face, index] of positions) draft = paintSticker(draft, face, index, color)
    assert.equal(countEditableColors(draft)[color], 8)
    assert.equal(paintSticker(draft, 'D', 1, color), draft)
    assert.equal(paintSticker(draft, 'U', 0, color), draft)
    const erased = paintSticker(draft, 'U', 0, null)
    assert.equal(countEditableColors(erased)[color], 7)
    assert.equal(draft.U[0], color)
    const filled = paintSticker(erased, 'D', 1, color)
    assert.equal(countEditableColors(filled)[color], 8)
    const other = Object.values(FACE_COLORS).find(value => value !== color)
    const replaced = paintSticker(filled, 'D', 1, other)
    assert.equal(countEditableColors(replaced)[color], 7)
    assert.equal(countEditableColors(replaced)[other], 1)
    assert.equal(paintSticker(replaced, 'D', 4, null), replaced)
  }
})

test('incomplete entries identify every missing face and sticker', () => {
  const draft = paintSticker(createCubeDraft(), 'U', 0, 'green')
  const result = validateCubeInput(draft)
  assert.equal(result.valid, false)
  const missing = result.issues.find(issue => issue.kind === 'missing').stickers
  assert.equal(missing.length, 47)
  assert.ok(missing.some(sticker => sticker.face === 'D' && sticker.index === 8))
  assert.ok(!missing.some(sticker => sticker.index === 4))
})

test('wrong counts identify excess positions and can be corrected without losing other entries', () => {
  const draft = createSolvedCube()
  draft.F[0] = 'white'
  const result = validateCubeInput(draft)
  assert.equal(result.valid, false)
  const white = result.issues.find(issue => issue.color === 'white')
  assert.equal(white.count, 10)
  assert.ok(white.stickers.some(sticker => sticker.face === 'F' && sticker.index === 0))
  assert.equal(result.issues.find(issue => issue.color === 'green').count, 8)
  assert.equal(validateCubeInput(paintSticker(draft, 'F', 0, 'green')).valid, true)
})

test('repeated centers rejected even when all color totals remain nine', () => {
  const draft = createSolvedCube()
  draft.U[4] = 'green'; draft.F[0] = 'white'
  const result = validateCubeInput(draft)
  assert.equal(result.valid, false)
  assert.ok(result.issues.some(issue => issue.kind === 'center' && issue.stickers.some(s => s.face === 'U' && s.index === 4)))
  assert.ok(!result.issues.some(issue => issue.kind === 'count'))
})

test('valid mixed cube transfers all 54 colors exactly without aliasing draft arrays', () => {
  const draft = applyMoves(createSolvedCube(), ['R', 'U', 'F2', "L'", 'B', 'D2'])
  const result = validateCubeInput(draft)
  assert.equal(result.valid, true)
  assert.deepEqual(result.cube, draft)
  for (const face of FACES) assert.notEqual(result.cube[face], draft[face])
  useCubeStore.getState().enqueue(['R', 'U'])
  const oldId = useCubeStore.getState().active.id
  useCubeStore.getState().loadCube(result.cube)
  useCubeStore.getState().finishMove(oldId)
  assert.deepEqual(useCubeStore.getState().cube, draft)
  assert.equal(useCubeStore.getState().active, null)
  assert.deepEqual(useCubeStore.getState().queue, [])
  result.cube.U[0] = 'red'
  assert.deepEqual(useCubeStore.getState().cube, draft)
})

test('invalid load leaves last accepted cube intact', () => {
  const before = useCubeStore.getState().cube
  const invalid = createSolvedCube(); invalid.U[0] = 'yellow'
  assert.throws(() => useCubeStore.getState().loadCube(invalid))
  assert.equal(useCubeStore.getState().cube, before)
})
