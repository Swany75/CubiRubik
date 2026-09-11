import test from 'node:test'
import assert from 'node:assert/strict'
import { applyMoves, createSolvedCube, FACE_COLORS, FACES, MOVES, isSolved } from '../.test-dist/cube-engine/index.js'
import { assertSolvable, CORNERS, EDGES, InvalidCubeError } from '../.test-dist/cube-engine/cubies.js'
import { solveWhiteCross, solveWhiteCorners, solveSecondLayer, solveFirstTwoLayers, isWhiteCrossSolved, isFirstLayerSolved, isFirstTwoLayersSolved, CORNER_ALGORITHMS, MIDDLE_ALGORITHMS, solverTableCoverage } from '../.test-dist/cube-engine/solver.js'

let seed = 17431
const random = max => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed % max }
const shuffled = size => {
  const values = Array.from({length:size}, (_, i) => i)
  for(let i=size-1;i>0;i--) { const j=random(i+1); [values[i],values[j]]=[values[j],values[i]] }
  return values
}
const parity = values => values.reduce((sum,v,i)=>sum+values.slice(i+1).filter(other=>other<v).length,0)%2

// Generate legal cubie states independently of move sequences: arbitrary piece
// permutations and orientations subject only to the three physical invariants.
function randomLegalCube() {
  const state=createSolvedCube(), edges=shuffled(12), corners=shuffled(8)
  if(parity(edges)!==parity(corners)) [edges[0],edges[1]]=[edges[1],edges[0]]
  for(const [slots,permutation,modulus] of [[EDGES,edges,2],[CORNERS,corners,3]]) {
    const orientations=slots.map(()=>random(modulus))
    orientations[slots.length-1]=(modulus-orientations.slice(0,-1).reduce((a,b)=>a+b,0)%modulus)%modulus
    slots.forEach((destination, index)=>{
      const colors=slots[permutation[index]].map(([face])=>FACE_COLORS[face])
      colors.forEach((color,i)=>{ const [face,cell]=destination[(i+orientations[index])%modulus]; state[face][cell]=color })
    })
  }
  return state
}

function verifyPhases(initial) {
  const original=structuredClone(initial)
  const solution=solveFirstTwoLayers(initial)
  assert.deepEqual(initial,original)
  assert.deepEqual(solution.phases.map(p=>p.id),['white-cross','white-corners','second-layer'])
  let current=initial
  for(const [index, phase] of solution.phases.entries()) {
    assert.ok(phase.moves.every(move=>MOVES.includes(move)))
    current=applyMoves(current,phase.moves)
    assert.ok([isWhiteCrossSolved,isFirstLayerSolved,isFirstTwoLayersSolved][index](current))
    assertSolvable(current)
  }
  // Explicit facelet assertions, independent of solver goal predicates.
  assert.ok(current.U.every(color=>color==='white'))
  for(const face of ['F','B','L','R']) assert.ok(current[face].slice(0,6).every(color=>color===FACE_COLORS[face]))
  assert.deepEqual(applyMoves(initial,solution.moves),current)
}

test('finite tables cover every legal placement/orientation of the four target pieces',()=>{
  assert.deepEqual(solverTableCoverage(),{'white-cross':12*11*10*9*2**4,'white-corners':8*7*6*5*3**4,'second-layer':8*7*6*5*2**4})
})

test('all insertion algorithms restore every protected sticker at algorithm boundaries',()=>{
  const labels=Object.fromEntries(FACES.map(face=>[face,Array.from({length:9},(_,i)=>`${face}${i}`)]))
  for(const [algorithms,protectedPieces] of [[CORNER_ALGORITHMS,EDGES.slice(0,4)],[MIDDLE_ALGORITHMS,[...EDGES.slice(0,4),...CORNERS.slice(0,4)]]]) {
    for(const algorithm of algorithms) {
      const after=applyMoves(labels,algorithm)
      for(const piece of protectedPieces) for(const [face,index] of piece) assert.equal(after[face][index],labels[face][index],algorithm.join(' '))
    }
  }
})

test('300 deterministic scrambles complete each phase without losing the previous ones',()=>{
  for(let i=0;i<300;i++) verifyPhases(applyMoves(createSolvedCube(),Array.from({length:25},()=>MOVES[random(18)])))
})

test('300 arbitrary legal piece states complete all three phases',()=>{
  for(let i=0;i<300;i++) verifyPhases(randomLegalCube())
})

test('phase APIs accept arbitrary valid states and skip already achieved goals',()=>{
  const state=randomLegalCube()
  assert.ok(isWhiteCrossSolved(applyMoves(state,solveWhiteCross(state))))
  assert.ok(isFirstLayerSolved(applyMoves(state,solveWhiteCorners(state))))
  assert.ok(isFirstTwoLayersSolved(applyMoves(state,solveSecondLayer(state))))
  for(const solve of [solveWhiteCross,solveWhiteCorners,solveSecondLayer]) assert.deepEqual(solve(createSolvedCube()),[])
})

test('last layer is not solved or disturbed if the first two layers are already complete',()=>{
  const state=applyMoves(createSolvedCube(),['D'])
  assert.equal(isSolved(state),false)
  assert.deepEqual(solveFirstTwoLayers(state).moves,[])
})

test('reject a single flipped edge, twisted corner and odd swap despite correct counts',()=>{
  const flipped=createSolvedCube(); [flipped.U[7],flipped.F[1]]=[flipped.F[1],flipped.U[7]]
  const twisted=createSolvedCube(); [twisted.U[8],twisted.R[0],twisted.F[2]]=[twisted.F[2],twisted.U[8],twisted.R[0]]
  const swapped=createSolvedCube(); [swapped.R[1],swapped.F[1]]=[swapped.F[1],swapped.R[1]]
  const mirrored=createSolvedCube(); [mirrored.R[0],mirrored.F[2]]=[mirrored.F[2],mirrored.R[0]]
  for(const state of [flipped,twisted,swapped,mirrored]) assert.throws(()=>solveFirstTwoLayers(state),InvalidCubeError)
})

test('reject missing, duplicated and impossible pieces and invalid face sizes',()=>{
  const duplicate=createSolvedCube(); [duplicate.R[1],duplicate.L[7]]=[duplicate.L[7],duplicate.R[1]]
  const missing=createSolvedCube(); missing.U[0]=null
  const oversized=createSolvedCube(); oversized.U.push('white')
  for(const state of [duplicate,missing,oversized]) assert.throws(()=>assertSolvable(state),InvalidCubeError)
})
