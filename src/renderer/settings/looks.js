/** What a squad, a full look and a saved preset change. Browser-safe and free of DOM so it can be tested. */

const bareSquad = () => [{}, {}, {}, {}, {}]
const outfitKey = outfit => ['hat', 'clothes', 'accessory'].map(slot => outfit?.[slot] || '').join('|')
const squadKey = minis => bareSquad().map((_, i) => outfitKey(minis?.[i])).join('/')

/** Dress the helpers. The lead is never touched. crew = null undresses them. */
export function applySquad(cfg, crew) {
  cfg.crew = crew?.id || ''
  cfg.minis = crew ? structuredClone(crew.minis) : bareSquad()
}

export function applyFullLook(cfg, crew) {
  applySquad(cfg, crew)
  cfg.him = structuredClone(crew.him)
}

export const wearsSquad = (cfg, crew) => squadKey(cfg.minis) === squadKey(crew?.minis)
export const wearsLook = (cfg, look) => outfitKey(cfg.him) === outfitKey(look.him) && squadKey(cfg.minis) === squadKey(look.minis)

export function dress(cfg, place, slot, itemId) {
  const outfit = place === 'lead' ? cfg.him : cfg.minis[place]
  if (itemId) outfit[slot] = itemId
  else delete outfit[slot]
  if (place !== 'lead') cfg.crew = ''
}

export function saveLook(cfg, id, name) {
  const { him, minis, crew, fx, computer } = structuredClone(cfg)
  cfg.favorites.unshift({ id, name, him, minis, crew, fx, computer })
}

/** Presets saved by the standalone page have no crew or computer. */
export function applySavedLook(cfg, look) {
  const { him, minis, crew = '', fx = cfg.fx, computer = cfg.computer } = structuredClone(look)
  Object.assign(cfg, { him, minis, crew, fx, computer })
}

export function deleteLook(cfg, id) {
  cfg.favorites = cfg.favorites.filter(look => look.id !== id)
}
