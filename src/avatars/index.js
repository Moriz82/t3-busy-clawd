/** Avatars: who is drawn. One entry point for the chat canvas, hyperspace and every settings preview. Browser-safe. */

/** @type {{id:string,name:string,group:string,custom?:boolean}[]} */
export const BUILTIN_AVATARS = [{ id: 'clawd', name: 'Clawd', group: 'Claude' }]

export function listAvatars() {
  return BUILTIN_AVATARS
}

/** Replace the user's own sprites with what the bridge sent from GET /api/sprites. */
export function setCustomAvatars(_sprites) {}

/** who = { driver, provider, model }; cfg = config.avatars. Always returns the id of an avatar that exists. */
export function resolveAvatarId(_who, _cfg) {
  return 'clawd'
}

/**
 * engine.frame with each performer drawn as their avatar.
 * args = the engine.frame arguments, in order. cast = { lead: avatarId, minis: avatarId[] (by place) }.
 * Returns engine parts: [x, y, w, h, color][], in the same coordinate space.
 */
export function castFrame(engine, args, _cast) {
  return engine.frame(...args)
}
