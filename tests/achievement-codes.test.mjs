import test from 'node:test'
import assert from 'node:assert/strict'
import { ACHIEVEMENT_TEST_CODES, ALL_ACHIEVEMENT_ORDER, UNLOCK_ALL_TEST_CODE, redeemAchievementCode } from '../.test-dist/achievements/catalog.js'
import { createSessionData, useSessionStore } from '../.test-dist/stores/session-store.js'
import { canCustomize } from '../.test-dist/appearance/custom-colors.js'

test('each test code resolves to exactly its individual achievement', () => {
  for (const [id, code] of Object.entries(ACHIEVEMENT_TEST_CODES)) assert.deepEqual(redeemAchievementCode(code), [id])
  assert.deepEqual(redeemAchievementCode('  cubi-cross '), ['cross-white'])
})

test('unlock all code grants every achievement and unlocks custom colors through normal store normalization', () => {
  useSessionStore.setState(createSessionData())
  const rewards = redeemAchievementCode(UNLOCK_ALL_TEST_CODE)
  assert.deepEqual(rewards, [...ALL_ACHIEVEMENT_ORDER])
  useSessionStore.getState().update({ unlockedAchievements: rewards })
  assert.equal(useSessionStore.getState().unlockedAchievements.length, ALL_ACHIEVEMENT_ORDER.length)
  assert.equal(canCustomize(useSessionStore.getState().unlockedAchievements), true)
})

test('unknown or malformed codes never resolve', () => {
  for (const code of ['', null, 42, 'CUBI-CROSS-OTHER', 'CUBI-ALLL', 'CUBI-T20\n']) assert.deepEqual(redeemAchievementCode(code), code === 'CUBI-T20\n' ? ['under-20'] : null)
})
