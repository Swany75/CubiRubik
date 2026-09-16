import test from 'node:test'
import assert from 'node:assert/strict'
import { FACES, FACE_BASIS, FACE_COLORS, applyMoves, createSolvedCube, stickerPosition } from '../.test-dist/cube-engine/index.js'
import { INPUT_ORDER, createCubeDraft, paintSticker, validateCubeInput } from '../.test-dist/cube-engine/input.js'
import { inputOrientation, inputStickerIndex, inputDisplayIndex } from '../.test-dist/cube-engine/input-orientation.js'

const normal = color => FACE_BASIS[FACES.find(face => FACE_COLORS[face] === color)].normal
const dot = (a,b) => a.reduce((sum,n,i) => sum+n*b[i],0)
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]

test('yellow grip is exact; every face respects opposite centers and handedness', () => {
  assert.deepEqual(inputOrientation('D'), {top:'orange',bottom:'red',left:'blue',right:'green',back:'white'})
  for (const face of FACES) {
    const guide = inputOrientation(face)
    assert.equal(new Set([...Object.values(guide),FACE_COLORS[face]]).size,6)
    for(const [a,b] of [[guide.top,guide.bottom],[guide.left,guide.right],[guide.back,FACE_COLORS[face]]]) assert.equal(dot(normal(a),normal(b)),-1)
    assert.equal(dot(cross(normal(guide.right),normal(guide.top)),FACE_BASIS[face].normal),1)
  }
})

test('each consecutive screen needs exactly one physical quarter-turn, without a half-turn or roll', () => {
  for(let i=1;i<INPUT_ORDER.length;i++) {
    const before=INPUT_ORDER[i-1], after=INPUT_ORDER[i]
    const a=inputOrientation(before),b=inputOrientation(after)
    const trace=dot(normal(a.right),normal(b.right))+dot(normal(a.top),normal(b.top))+dot(FACE_BASIS[before].normal,FACE_BASIS[after].normal)
    assert.equal(trace,1) // Relative rotation trace = 1 + 2*cos(90 degrees).
    if (after==='F'||after==='D') {
      assert.equal(a.right,b.right)
      assert.equal(FACE_COLORS[before],b.top)
    } else {
      assert.equal(a.top,'white');assert.equal(b.top,'white')
      assert.equal(a.right,FACE_COLORS[after])
    }
  }
})

test('display indices match physical positions in the indicated grip; error coordinates round-trip', () => {
  for(const face of FACES) {
    const guide=inputOrientation(face)
    const indices=Array.from({length:9},(_,i)=>inputStickerIndex(face,i))
    assert.equal(new Set(indices).size,9)
    assert.equal(indices[4],4)
    for(let display=0;display<9;display++) {
      const position=FACE_BASIS[face].normal.map((n,axis)=>n+(display%3-1)*normal(guide.right)[axis]+(1-Math.floor(display/3))*normal(guide.top)[axis])
      assert.deepEqual(stickerPosition(face,indices[display]),position)
      assert.equal(inputDisplayIndex(face,indices[display]),display)
      if(face!=='D') assert.equal(indices[display],display)
    }
  }
  assert.equal(inputStickerIndex('D',0),6)
  assert.equal(inputDisplayIndex('D',0),2)
})

test('copying an asymmetric physical cube through all six screen grips preserves every engine sticker', () => {
  const cube=applyMoves(createSolvedCube(),['R',"U'",'F2','L','B',"D'"])
  let draft=createCubeDraft()
  for(const face of INPUT_ORDER) {
    const guide=inputOrientation(face)
    for(let display=0;display<9;display++) {
      if(display===4) continue
      const position=FACE_BASIS[face].normal.map((n,axis)=>n+(display%3-1)*normal(guide.right)[axis]+(1-Math.floor(display/3))*normal(guide.top)[axis])
      const source=Array.from({length:9},(_,i)=>i).find(i=>stickerPosition(face,i).every((n,axis)=>n===position[axis]))
      draft=paintSticker(draft,face,inputStickerIndex(face,display),cube[face][source])
    }
  }
  assert.deepEqual(validateCubeInput(draft).cube,cube)
})
