import * as engine from './vendor-engine.mjs'
import { CYBER_ITEM_META, registerCyberWardrobe } from './cyber-wardrobe.mjs'
import { CUSTOM_CREWS, FX_REMAPS, SPRITE_FX, remapSpriteColor } from './fx-palettes.mjs'

registerCyberWardrobe()

export const T3BC_ENGINE = {
  ...engine,
  CUSTOM_CREWS,
  ALL_CREWS: { ...engine.CREWS, ...CUSTOM_CREWS },
  CYBER_ITEM_META,
  FX_REMAPS,
  SPRITE_FX,
  remapSpriteColor,
}

if (typeof globalThis !== 'undefined') {
  globalThis.__T3BC_ENGINE__ = T3BC_ENGINE
}
