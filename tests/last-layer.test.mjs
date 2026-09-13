import test from 'node:test'
import assert from 'node:assert/strict'
import { applyMoves, createSolvedCube, FACE_COLORS, MOVES } from '../.test-dist/cube-engine/index.js'
import { CORNERS, EDGES, assertSolvable } from '../.test-dist/cube-engine/cubies.js'
import { isFirstTwoLayersSolved } from '../.test-dist/cube-engine/solver.js'
import { solveCube, recognizeYellowCross, isYellowCrossSolved, areYellowCornersPlaced, solveYellowCross, permuteYellowCorners, orientYellowCorners } from '../.test-dist/cube-engine/last-layer.js'

let seed = 93712
const random = max => { seed = (Math.imul(seed,1664525)+1013904223)>>>0; return Math.floor(seed/2**32*max) }
const patterns = new Set()
function verify(initial) {
  const snapshot=structuredClone(initial)
  const solution=solveCube(initial)
  assert.equal(solution.phases.length,6)
  assert.deepEqual(initial,snapshot)
  let current=initial
  for(const [i,phase] of solution.phases.entries()) {
    assert.ok(phase.moves.every(move=>MOVES.includes(move)))
    current=applyMoves(current,phase.moves)
    if(i>=2) assert.ok(isFirstTwoLayersSolved(current))
    if(i>=3) assert.ok(isYellowCrossSolved(current))
    if(i>=4) assert.ok(areYellowCornersPlaced(current))
    if(i===3) patterns.add(phase.pattern)
  }
  assert.deepEqual(current,createSolvedCube())
  assert.deepEqual(applyMoves(initial,solution.moves),current)
}
const permutations = values => values.length ? values.flatMap((v,i)=>permutations(values.filter((_,j)=>j!==i)).map(rest=>[v,...rest])) : [[]]
const parity = p => p.reduce((n,v,i)=>n+p.slice(i+1).filter(w=>w<v).length,0)%2
function lastLayer(edgePermutation,cornerPermutation,flips=[0,0,0,0],twists=[0,0,0,0]) {
  const cube=createSolvedCube()
  for(const [slots,permutation,orientations] of [[EDGES.slice(4,8),edgePermutation,flips],[CORNERS.slice(4),cornerPermutation,twists]]) {
    slots.forEach((destination,i)=>slots[permutation[i]].forEach(([face],j)=>{
      const [target,index]=destination[(j+orientations[i])%destination.length]
      cube[target][index]=FACE_COLORS[face]
    }))
  }
  assertSolvable(cube)
  return cube
}

test('500 reproducible scrambles complete six phases with all four cross patterns',()=>{
  for(let i=0;i<500;i++) verify(applyMoves(createSolvedCube(),Array.from({length:25},()=>MOVES[random(18)])))
  assert.deepEqual([...patterns].sort(),['L','cruz','línea','punto'].sort())
})

test('all 288 parity-compatible last-layer permutations, including misaligned yellow edges',()=>{
  const all=permutations([0,1,2,3])
  for(const edges of all) for(const corners of all) if(parity(edges)===parity(corners)) verify(lastLayer(edges,corners))
})

test('all 216 combinations of legal yellow edge flips and corner twists',()=>{
  for(let flip=0;flip<8;flip++) for(let twist=0;twist<27;twist++) {
    const f=[flip&1,(flip>>1)&1,(flip>>2)&1]; f.push(f.reduce((a,b)=>a+b,0)%2)
    const t=[twist%3,Math.floor(twist/3)%3,Math.floor(twist/9)]; t.push((3-t.reduce((a,b)=>a+b,0)%3)%3)
    verify(lastLayer([0,1,2,3],[0,1,2,3],f,t))
  }
})

test('solved cubes and every single-move case work; completed phases return no moves',()=>{
  assert.deepEqual(solveCube(createSolvedCube()).moves,[])
  for(const move of MOVES) verify(applyMoves(createSolvedCube(),[move]))
  for(const solve of [solveYellowCross,permuteYellowCorners,orientYellowCorners]) assert.deepEqual(solve(createSolvedCube()),[])
  const offset=applyMoves(createSolvedCube(),['D'])
  assert.equal(recognizeYellowCross(offset),'cruz')
  assert.equal(isYellowCrossSolved(offset),false)
  assert.ok(isYellowCrossSolved(applyMoves(offset,solveYellowCross(offset))))
})

test('all three new APIs handle a cube that still needs previous phases',()=>{
  const initial=applyMoves(createSolvedCube(),['R','F','U2',"L'"])
  assert.ok(isYellowCrossSolved(applyMoves(initial,solveYellowCross(initial))))
  assert.ok(areYellowCornersPlaced(applyMoves(initial,permuteYellowCorners(initial))))
  assert.deepEqual(applyMoves(initial,orientYellowCorners(initial)),createSolvedCube())
})

test('impossible last-layer states are rejected before returning a plan',()=>{
  const cube=createSolvedCube(); [cube.D[1],cube.F[7]]=[cube.F[7],cube.D[1]]
  assert.throws(()=>solveCube(cube),/arista volteada/)
})
