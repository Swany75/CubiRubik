import test from 'node:test'
import assert from 'node:assert/strict'
import { createSolvedCube, applyMoves } from '../.test-dist/cube-engine/index.js'
import { useCubeStore } from '../.test-dist/stores/cube-store.js'
import { createSessionData, useSessionStore } from '../.test-dist/stores/session-store.js'
import { createPracticeStats, decodePractice } from '../.test-dist/achievements/practice.js'
import { ALL_ACHIEVEMENT_ORDER, ACHIEVEMENT_SKINS, practiceRewards, TIME_GOALS, COUNT_GOALS } from '../.test-dist/achievements/catalog.js'
import { captureSession, decodeSession, startPersistence } from '../.test-dist/session/persistence.js'

const cube = () => useCubeStore.getState()
const ui = () => useSessionStore.getState()
const finish = () => cube().finishMove(cube().active.id)
const plan = { moves: ['R', 'R'], phases: [{ id: 'white-cross', label: 'Cruz blanca', moves: ['R', 'R'] }] }
function reset() {
  cube().reset()
  useCubeStore.setState({ practice: createPracticeStats(), practiceActive: false, practiceTick: null })
  useSessionStore.setState({ ...createSessionData(), playing: false, celebrating: false })
}
function begin() {
  cube().loadCube(applyMoves(createSolvedCube(), ['R2']))
  cube().installSolution(plan, cube().revision)
  cube().setPracticeActive(true)
}
function clock(t) {
  let now = 0
  t.mock.method(performance, 'now', () => now)
  return ms => { now += ms }
}
function disk() {
  const data = new Map()
  return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) }
}

test('clock starts on first forward turn, excludes pauses, includes thinking/backtracking, ends on final commit', t => {
  reset(); const advance = clock(t); begin()
  advance(100_000); cube().tickPractice()
  assert.equal(cube().practice.run.elapsedMs, 0)
  cube().nextStep(); advance(1000); finish()
  advance(2000); cube().setPracticeActive(false)
  assert.equal(cube().practice.run.elapsedMs, 3000)
  advance(500_000); cube().tickPractice()
  assert.equal(cube().practice.run.elapsedMs, 3000)
  cube().setPracticeActive(true)
  cube().previousStep(); advance(500); finish()
  cube().nextStep(); advance(500); finish()
  cube().nextStep(); advance(1000)
  assert.equal(cube().practice.completedCount, 0)
  finish()
  assert.equal(cube().practice.completedCount, 1)
  assert.equal(cube().practice.bestMs, 5000)
  advance(50_000); cube().tickPractice()
  assert.equal(cube().practice.run.elapsedMs, 5000)
})

test('time rewards are strict thresholds, checked only on a completed solution', t => {
  const advance = clock(t)
  for(const ms of [20*60_000,20*60_000-1,10*60_000,10*60_000-1,5*60_000,5*60_000-1]) {
    reset(); const stop = startPersistence(disk()); begin()
    cube().nextStep(); advance(ms/2); finish()
    assert.deepEqual(practiceRewards(cube().practice), [])
    assert.ok(TIME_GOALS.every(goal => !ui().unlockedAchievements.includes(goal.id)))
    cube().nextStep(); advance(ms/2); finish()
    for(const goal of TIME_GOALS) assert.equal(ui().unlockedAchievements.includes(goal.id), ms<goal.minutes*60_000)
    assert.ok(ui().unlockedAchievements.includes('solves-1'))
    assert.equal(ui().skin, 'classic')
    stop()
  }
})

test('reviewing the last move, duplicate callbacks, repeated next clicks and reloading cannot count twice', t => {
  reset(); const advance = clock(t), storage = disk(); let stop = startPersistence(storage); begin()
  cube().nextStep(); advance(500); finish()
  cube().nextStep(); const id = cube().active.id
  for(let i=0;i<10;i++) cube().nextStep()
  advance(500); finish(); cube().finishMove(id)
  assert.equal(cube().practice.completedCount,1)
  cube().previousStep(); finish()
  stop(); reset(); advance(1_000_000)
  stop = startPersistence(storage)
  assert.equal(cube().practice.completedCount,1)
  cube().setPracticeActive(true); cube().nextStep(); finish()
  assert.equal(cube().practice.completedCount,1)
  assert.equal(cube().practice.bestMs,1000)
  assert.equal(new Set(ui().unlockedAchievements).size,ui().unlockedAchievements.length)
  stop()
})

test('paused reload resumes elapsed active time and never includes time with the tab closed', t => {
  reset(); const advance = clock(t), storage=disk(); let stop=startPersistence(storage); begin()
  cube().nextStep(); advance(1234); finish()
  cube().setPracticeActive(false)
  const saved=captureSession()
  assert.equal(saved.practice.run.elapsedMs,1234)
  assert.equal(Object.hasOwn(saved,'practiceTick'),false)
  stop(); reset(); advance(60_000_000); stop=startPersistence(storage)
  assert.equal(cube().practiceTick,null)
  assert.equal(cube().practice.run.elapsedMs,1234)
  cube().setPracticeActive(true); cube().nextStep(); advance(766); finish()
  assert.equal(cube().practice.lastMs,2000)
  assert.equal(cube().practice.completedCount,1)
  stop()
})

test('count milestones at 1, 5 and 25 persist with separate skins and do not change the selected finish', t => {
  reset(); const advance=clock(t), storage=disk(); let stop=startPersistence(storage)
  assert.equal(new Set(ALL_ACHIEVEMENT_ORDER.map(id=>ACHIEVEMENT_SKINS[id])).size,13)
  for(let count=1;count<=25;count++) {
    begin(); cube().nextStep(); advance(1000); finish(); cube().nextStep(); advance(1000); finish()
    assert.equal(cube().practice.completedCount,count)
    for(const goal of COUNT_GOALS) assert.equal(ui().unlockedAchievements.includes(goal.id),count>=goal.count)
    if(count===1) ui().update({skin:'lagoon'})
    assert.equal(ui().skin,'lagoon')
  }
  stop(); reset(); stop=startPersistence(storage)
  assert.equal(cube().practice.completedCount,25)
  assert.equal(ui().skin,'lagoon')
  for(const goal of [...TIME_GOALS,...COUNT_GOALS]) {
    const skin=ACHIEVEMENT_SKINS[goal.id];ui().update({skin});assert.equal(ui().skin,skin)
  }
  stop()
})

test('manual turns, invalid final states and already solved inputs earn no completion', t => {
  reset(); clock(t); begin(); cube().nextStep(); finish()
  ui().manualMove('F'); finish()
  assert.equal(cube().practice.run,null)
  assert.equal(cube().practice.completedCount,0)
  cube().loadCube(createSolvedCube())
  cube().installSolution({moves:[],phases:[]},cube().revision)
  cube().nextStep();assert.equal(cube().practice.completedCount,0)
  cube().installSolution(plan,cube().revision)
  cube().nextStep();finish();cube().nextStep();finish()
  assert.equal(cube().practice.completedCount,0) // This deliberately invalid guide ends on R2.
})

test('old and malformed saves preserve the cube without inventing a measured time', t => {
  reset(); const advance=clock(t); begin(); cube().nextStep();advance(500);finish()
  const old=captureSession();delete old.practice
  const restored=decodeSession(JSON.stringify(old))
  assert.deepEqual(restored.cube,old.cube)
  assert.equal(restored.practice.run.timingEligible,false)
  useCubeStore.setState({cube:restored.cube,solution:restored.solution,cursor:restored.cursor,practice:restored.practice,practiceTick:null,practiceActive:false})
  cube().nextStep();finish()
  assert.equal(cube().practice.completedCount,1)
  assert.equal(cube().practice.bestMs,null)
  assert.deepEqual(practiceRewards(cube().practice),['solves-1'])
  for(const invalid of [null,{completedCount:-1,bestMs:-1},{completedCount:Infinity,bestMs:NaN},{run:{elapsedMs:-1}}]) {
    const safe=decodePractice(invalid,true,1,2)
    assert.equal(safe.completedCount,0);assert.equal(safe.bestMs,null)
  }
})
