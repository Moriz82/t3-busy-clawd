import { drawCast } from './cast.js'
import { ROSTER } from './roster.js'
import { numberOf, selfOf } from './selves.js'
import { compileSheet, compileSkin } from './shapes.js'

export { numberOf }

/** Avatars: who is drawn. One entry point for the chat canvas, hyperspace and every settings preview. Browser-safe. */

export const BUILTIN_AVATARS = ROSTER.map(({ id, name, group, about }) => ({ id, name, group, about }))

/** Models by family. The first one with a word of the model's name wins, so the particular ones come before their makers. */
export const MODEL_FAMILIES = [
  { id: 'opus', label: 'Opus', group: 'Claude', avatar: 'opus' },
  { id: 'sonnet', label: 'Sonnet', group: 'Claude', avatar: 'sonnet' },
  { id: 'haiku', label: 'Haiku', group: 'Claude', avatar: 'haiku' },
  { id: 'fable', label: 'Fable', group: 'Claude', avatar: 'fable' },
  { id: 'mythos', label: 'Mythos', group: 'Claude', avatar: 'mythos' },
  { id: 'claude', label: 'Other Claude models', group: 'Claude', avatar: 'clawd' },
  { id: 'astra', label: 'Astra', group: 'Codex', avatar: 'astra' },
  { id: 'sol', label: 'Sol', group: 'Codex', avatar: 'sol' },
  { id: 'terra', label: 'Terra', group: 'Codex', avatar: 'terra' },
  { id: 'luna', label: 'Luna', group: 'Codex', avatar: 'luna' },
  { id: 'gpt', label: 'Other GPT models', group: 'Codex', avatar: 'codex' },
  { id: 'neon', label: 'Neon', group: 'Antigravity', avatar: 'neon' },
  { id: 'carbon', label: 'Carbon', group: 'Antigravity', avatar: 'carbon' },
  { id: 'helium', label: 'Helium', group: 'Antigravity', avatar: 'helium' },
  { id: 'hydrogen', label: 'Hydrogen', group: 'Antigravity', avatar: 'hydrogen' },
  { id: 'gemini', label: 'Other Gemini models', group: 'Antigravity', avatar: 'antigravity' },
  { id: 'grok', label: 'Grok', group: 'Cursor', avatar: 'grok' },
  { id: 'composer', label: 'Composer', group: 'Cursor', avatar: 'grok' },
  { id: 'deepseek', label: 'DeepSeek', group: 'Open models', avatar: 'deepseek' },
  { id: 'gx10', label: 'GX10', group: 'Open models', avatar: 'gx10' },
]

export const PROVIDERS = [
  { id: 'claudeAgent', label: 'Claude', avatar: 'clawd' },
  { id: 'codex', label: 'Codex', avatar: 'codex' },
  { id: 'cursor', label: 'Cursor', avatar: 'grok' },
  { id: 'opencode', label: 'OpenCode', avatar: 'opencode' },
  { id: 'antigravity', label: 'Antigravity', avatar: 'antigravity' },
  { id: 'acpRegistry', label: 'Other agents', avatar: 'generic' },
  { id: 'remote', label: 'Remote', avatar: 'generic' },
]

/** Compiled looks by avatar id. Clawd has none: he is what the engine draws. */
const builtin = new Map(ROSTER.map(one => [one.id, one.colors ? compileSkin(one) : null]))
/** id -> { rev, info, look }. A sheet has no look until its picture is read. */
let custom = new Map()

export function listAvatars() {
  return [...BUILTIN_AVATARS, ...[...custom.values()].map(({ info }) => info)]
}

/** Reads a base64 PNG without an <img>, so the page's rules for pictures do not matter. */
async function readPng(base64) {
  const bytes = Uint8Array.from(atob(base64), ch => ch.charCodeAt(0))
  const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })
  const { width, height } = bitmap
  const ctx = new OffscreenCanvas(width, height).getContext('2d', { willReadFrequently: true })
  ctx.drawImage(bitmap, 0, 0)
  bitmap.close()
  return { width, height, data: ctx.getImageData(0, 0, width, height).data }
}

/**
 * Replace the user's own sprites with what the bridge sent from GET /api/sprites. Skins are there at once, and the promise is
 * done when the sheets are too: until then those are drawn as the visitor. `read` turns a base64 PNG into { width, height, data }.
 */
export async function setCustomAvatars(sprites, read = readPng) {
  const next = new Map()
  const pending = []
  for (const { id, rev, name, about, type, manifest, png } of sprites ?? []) {
    const was = custom.get(id)
    if (was?.rev === rev) {
      next.set(id, was)
      continue
    }
    const entry = { rev, info: { id, name, group: 'Your sprites', about, custom: true }, look: builtin.get('generic') }
    next.set(id, entry)
    // Whoever drew it may have given it a mouth.
    if (type === 'skin') entry.look = compileSkin({ ...manifest, hasMouth: true })
    else pending.push(read(png).then(image => (entry.look = compileSheet(manifest, image))))
  }
  custom = next
  await Promise.all(pending)
}

const has = id => builtin.has(id) || custom.has(id)
const lookOf = id => (custom.get(id) ?? { look: builtin.get(id) ?? null }).look
/** The words in a name: 'gemini-4-neon-high' and '["gx10-auto","gx10"]' alike. */
const wordsIn = name => String(name ?? '').toLowerCase().split(/[^a-z0-9]+/)
const familyIn = name => {
  const words = wordsIn(name)
  return MODEL_FAMILIES.find(({ id }) => words.includes(id))
}

/** The family a model belongs to, such as 'opus', or null. */
export const modelFamily = model => familyIn(model)?.id ?? null

/**
 * who = { driver, provider, model }; cfg = config.avatars. Always returns the id of an avatar that exists.
 * An avatar picked in `cfg.lead` comes first, so for a helper pass { ...cfg, lead: 'auto' }.
 * Then the user's choice for the model, its family, the provider and the driver, and then the same from the lists above.
 */
export function resolveAvatarId({ driver, provider, model } = {}, { lead, providers = {}, models = {} } = {}) {
  const family = familyIn(model)
  const own = (map, key) => (key != null && Object.hasOwn(map, key) ? map[key] : undefined)
  const byProvider = PROVIDERS.find(({ id }) => id === driver) ?? PROVIDERS.find(({ id }) => id === provider)
  // 'default' says nothing about the model, and a name like 'dsh-gx10' says more than that it is somewhere else.
  const picks = [
    lead,
    own(models, String(model ?? '')),
    own(models, family?.id),
    own(providers, provider),
    own(providers, driver),
    family?.avatar,
    byProvider?.avatar === 'generic' ? undefined : byProvider?.avatar,
    familyIn(provider)?.avatar,
    PROVIDERS.find(({ id }) => wordsIn(provider).includes(id))?.avatar,
  ]
  return picks.find(id => id !== undefined && has(id)) ?? 'generic'
}

let isEveryoneDressed = false
/** The lead always wears his outfit. On a helper it hides most of who that is, so only with `avatars.dressAll` do all of them wear theirs. */
export function dressEveryone(on) {
  isEveryoneDressed = Boolean(on)
}
/** Whether a helper with this avatar goes without the outfit it is given. Clawd and the user's own sprites never do. */
export const keepsOwnLook = id => !isEveryoneDressed && !custom.has(id) && Boolean(builtin.get(id))
/** Who to show a helper's outfit on: the avatar itself, or Clawd when it would not wear it. */
export const modelFor = id => (keepsOwnLook(id) ? 'clawd' : id)

/**
 * engine.frame with each performer drawn as their avatar.
 * args = the engine.frame arguments, in order. cast = { lead: avatarId, minis: avatarId[] (by place) }.
 * A sprite sheet also goes by `action` and `miniActions` (by place), ids from ACTIONS: without them, by the scene.
 * `selves` = { lead, minis }, each { name, look }, makes them someone in particular, in clothes of their own: `look` is what
 * they picked, and the rest follows from the name. `faces` = { lead, minis }, each
 * { seed, t } with `t` in tenths of a second, gives them faces that go with the action or with the `mood` in there, and `isSmall` is for one that is only a few pixels tall.
 * Returns engine parts: [x, y, w, h, color][], in the same coordinate space.
 */
export function castFrame(engine, args, { lead = 'clawd', minis = [], action, miniActions, selves: asked = {}, faces } = {}) {
  const made = (self, id = 'clawd') => (self ? selfOf(self.name, id, self.look ?? undefined) : undefined)
  const selves = { lead: made(asked.lead, lead), minis: asked.minis?.map((self, place) => made(self, minis[place])) }
  const wearsOf = ({ place, wears }) => selves.minis?.[place]?.wears ?? (keepsOwnLook(minis[place]) ? NOTHING : wears)
  if (args[4]?.helpers.some(helper => wearsOf(helper) !== helper.wears)) {
    args = args.with(4, { ...args[4], helpers: args[4].helpers.map(helper => ({ ...helper, wears: wearsOf(helper) })) })
  }
  if (selves.lead) args = args.with(8, { ...args[8], outfit: selves.lead.wears })
  return drawCast(engine, args, { lead: lookOf(lead), minis: minis.map(lookOf), action, miniActions, selves, faces })
}
const NOTHING = {}
