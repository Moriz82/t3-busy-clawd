import assert from 'node:assert/strict'
import { test } from 'node:test'
import { applyFullLook, applySavedLook, applySquad, deleteLook, dress, saveLook, wearsLook, wearsSquad } from '../src/renderer/settings/looks.js'

const crew = { id: 'pirates', him: { hat: 'captain' }, minis: [{ hat: 'bandana' }, {}, { hat: 'hook' }, {}, {}] }
const config = () => ({ him: { hat: 'santa' }, minis: [{}, {}, {}, {}, {}], crew: '', fx: 'none', computer: 'laptop', favorites: [] })

test('a squad dresses the helpers and leaves the lead alone', () => {
  const cfg = config()
  applySquad(cfg, crew)
  assert.deepEqual(cfg.him, { hat: 'santa' })
  assert.equal(cfg.crew, 'pirates')
  assert.ok(wearsSquad(cfg, crew))
  applySquad(cfg, null)
  assert.deepEqual(cfg.him, { hat: 'santa' })
  assert.ok(wearsSquad(cfg, undefined))
})

test('editing one place changes only that place, and not the catalog', () => {
  const cfg = config()
  applySquad(cfg, crew)
  dress(cfg, 0, 'hat', 'crown')
  assert.equal(crew.minis[0].hat, 'bandana')
  assert.equal(cfg.minis[2].hat, 'hook')
  assert.equal(cfg.crew, '')
  assert.ok(!wearsSquad(cfg, crew))
})

test('a saved preset brings the whole look back and can be deleted', () => {
  const cfg = config()
  applySquad(cfg, crew)
  saveLook(cfg, 'a', 'Mine')
  applyFullLook(cfg, { id: 'x', him: {}, minis: [{}, {}, {}, {}, {}] })
  cfg.computer = 'pc'
  applySavedLook(cfg, cfg.favorites[0])
  assert.ok(wearsLook(cfg, cfg.favorites[0]))
  assert.equal(cfg.computer, 'laptop')
  assert.equal(cfg.crew, 'pirates')
  dress(cfg, 'lead', 'hat', '')
  assert.equal(cfg.favorites[0].him.hat, 'santa')
  deleteLook(cfg, 'a')
  assert.deepEqual(cfg.favorites, [])
})
