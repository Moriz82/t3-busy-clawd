import { modelFor } from '../../avatars/index.js'
import { block, el, section, stack, tileGrid } from './dom.js'
import { agentAvatar, drawSquad, drawPortrait } from './draw.js'
import { applySquad, wearsSquad } from './looks.js'
import { avatarPicker, outfitPicker } from './pickers.js'
import { MockChat, SAMPLE_AGENTS } from './stage.js'

const OVERFLOW = [
  { id: 'swarm', label: 'Swarm', desc: 'Riders, a counter and a busy screen' },
  { id: 'compact', label: 'Compact', desc: 'Riders and a counter' },
  { id: 'badge', label: 'Badge only', desc: 'One helper and a counter' },
]

export function subagentsTab(page) {
  const { controls, catalog, stage } = page
  // Everyone needs the room, and the switch for it should not move from under the pointer
  stage.setTall(true)
  page.onLeave(() => {
    stage.setTall(false)
    stage.setAgents(Math.min(stage.agents, 9))
  })

  /** Avatars of the helpers in the five places under the current choice, or under `mode`. */
  const helperAvatars = (mode = page.config().subagents.avatarMode) =>
    SAMPLE_AGENTS.map(agent => {
      const cfg = page.config()
      if (mode === 'lead') return page.leadAvatar()
      return mode === 'fixed' ? cfg.subagents.avatar : agentAvatar(cfg, agent)
    })
  const helperOutfits = (mode = page.config().subagents.outfitMode) => {
    const cfg = page.config()
    if (mode === 'squad') return cfg.minis
    return cfg.minis.map(() => (mode === 'lead' ? cfg.him : {}))
  }
  const helpers = (outfits, avatars = () => helperAvatars(), selves = undefined) =>
    page.canvas((c, ms, playing) => drawSquad(c, { outfits: outfits(), avatars: avatars(), selves, config: page.config(), ms: playing ? ms : 0 }), 'hover', 'is-helpers')

  const chats = OVERFLOW.map(mode => {
    const chat = new MockChat({ composer: el('div', { className: 't3bc-ns-mock-edge' }), ticker: false })
    page.onLeave(() => chat.destroy())
    const cover = page.canvas((_, ms, playing) => {
      const cfg = page.config()
      chat.draw({
        config: { ...cfg, size: 100, position: 'right', overflowMode: mode.id, subagents: { ...cfg.subagents, everyone: false }, effects: { ...cfg.effects, enabled: true, interactive: false } },
        action: 'wait',
        agents: Math.min(4, cfg.maxMinis) + 3,
        who: page.who(),
        nowMs: performance.now(),
        reducedMotion: !playing,
      })
    }, 'live', 't3bc-ns-cover')
    chat.node.prepend(cover)
    return { ...mode, node: chat.node }
  })

  const fixedPicker = el('div', { className: 't3bc-ns-panel' }, [
    avatarPicker(page, {
      label: 'Avatar for every helper',
      get: cfg => cfg.subagents.avatar,
      set: (cfg, id) => { cfg.subagents.avatar = id },
    }),
  ])
  controls.onSync(cfg => { fixedPicker.hidden = cfg.subagents.avatarMode !== 'fixed' })

  const choice = (label, options, get, set) =>
    tileGrid(
      options.map(o => controls.tile({ ...o, isOn: cfg => get(cfg) === o.id, onPick: () => controls.commit(cfg => set(cfg, o.id)) })),
      'l',
      { 'aria-label': label },
    )

  // One place of the squad at a time
  const editor = el('div', { className: 't3bc-ns-panel', hidden: true })
  const places = [0, 1, 2, 3, 4].map(place => {
    const node = controls.tile({
      label: `Place ${place + 1}`,
      desc: place === 0 && 'Next to the lead',
      picture: page.canvas(
        (c, ms, playing) => drawPortrait(c, { avatar: modelFor(helperAvatars()[place]), outfit: page.config().minis[place], fx: page.config().fx, ms, playing }),
        'hover',
        'is-portrait',
      ),
      onPick: () => {
        const wasOpen = node.getAttribute('aria-expanded') === 'true'
        for (const other of places) other.setAttribute('aria-expanded', 'false')
        editor.hidden = wasOpen
        if (wasOpen) return
        node.setAttribute('aria-expanded', 'true')
        editor.replaceChildren(
          el('div', { className: 't3bc-ns-panel-head' }, [el('span', { className: 't3bc-ns-row-title', text: `Outfit for place ${place + 1}` })]),
          outfitPicker(page, place),
        )
      },
    })
    node.setAttribute('aria-expanded', 'false')
    return node
  })

  // With everyone shown there are no places to run out of
  const onlyForSome = node => {
    controls.onSync(cfg => { node.hidden = cfg.subagents.everyone })
    return node
  }

  const isOwn = cfg => cfg.subagents.outfitMode === 'own'
  const onlyIf = (isShown, node) => {
    controls.onSync(cfg => { node.hidden = !isShown(cfg) })
    return node
  }
  const unlessOwn = node => onlyIf(cfg => !isOwn(cfg), node)

  const squads = [{ id: '', name: 'No squad', minis: null }, ...catalog.crews]

  return stack([
    section('Helpers', [
      controls.toggle({
        title: 'Show helpers',
        desc: 'A small helper appears for every running agent.',
        get: cfg => cfg.showMinis !== false,
        set: (cfg, v) => { cfg.showMinis = v },
      }),
      controls.toggle({
        title: 'Show every agent',
        desc: 'Also the agents your agents started, and theirs. They get smaller when there are many, and pointing at one tells who it is.',
        get: cfg => cfg.subagents.everyone,
        set: (cfg, v) => {
          cfg.subagents.everyone = v
          stage.setAgents(v ? Math.max(stage.agents, 15) : stage.agents, v)
        },
      }),
      onlyForSome(controls.segment({
        title: 'Most helpers at once',
        options: [1, 2, 3, 4].map(n => ({ id: n, label: String(n) })),
        get: cfg => Number(cfg.maxMinis),
        set: (cfg, n) => {
          cfg.maxMinis = n
          stage.setAgents(Math.max(stage.agents, n + 1))
        },
      })),
      onlyForSome(block('When there are more agents than that', 'Shown here with three agents too many.', choice(
        'When there are more agents',
        chats.map(({ id, label, desc, node }) => ({ id, label, desc, picture: node })),
        cfg => cfg.overflowMode,
        (cfg, id) => { cfg.overflowMode = id },
      ))),
      controls.slider({
        title: 'Helper size',
        min: 60,
        max: 140,
        step: 5,
        get: cfg => cfg.subagents.size,
        set: (cfg, v) => { cfg.subagents.size = v },
        format: v => `${v}%`,
      }),
      controls.toggle({
        title: 'Act out their own work',
        desc: 'Each helper does what its agent is doing. Off, they all just work at a computer.',
        get: cfg => cfg.subagents.actOut,
        set: (cfg, v) => { cfg.subagents.actOut = v },
      }),
      controls.toggle({
        title: 'Show names',
        desc: 'The name of the agent under its helper.',
        get: cfg => cfg.subagents.showNames,
        set: (cfg, v) => { cfg.subagents.showNames = v },
      }),
      controls.toggle({
        title: 'Show status',
        desc: 'Marks agents that wait or have failed.',
        get: cfg => cfg.subagents.showStatus,
        set: (cfg, v) => { cfg.subagents.showStatus = v },
      }),
    ], 'Use the agent counter on the preview above to see them with more or fewer agents.'),
    section('Who they are', [
      choice(
        'Who they are',
        [
          { id: 'auto', label: 'Automatic', desc: "Each agent's own provider and model" },
          { id: 'lead', label: 'Same as the lead', desc: 'Copies of your lead' },
          { id: 'fixed', label: 'One avatar', desc: 'The same one for every helper' },
        ].map(o => ({ ...o, picture: helpers(() => [{}, {}, {}, {}, {}], () => helperAvatars(o.id)) })),
        cfg => cfg.subagents.avatarMode,
        (cfg, id) => { cfg.subagents.avatarMode = id },
      ),
      fixedPicker,
    ]),
    section('What they wear', [
      unlessOwn(controls.toggle({
        title: 'Dress every helper',
        desc: 'Off, only Clawd and your own sprites wear outfits here. Opus, Codex and the others keep their own look.',
        get: cfg => cfg.avatars.dressAll,
        set: (cfg, v) => { cfg.avatars.dressAll = v },
      })),
      choice(
        'What they wear',
        [
          { id: 'squad', label: 'Squad', desc: 'The outfits set below' },
          { id: 'own', label: 'Each their own', desc: 'Random hair, clothes and more for every agent' },
          { id: 'lead', label: "The lead's outfit", desc: 'Everyone matches' },
          { id: 'none', label: 'Nothing', desc: 'Plain helpers' },
        ].map(o => ({ ...o, picture: o.id === 'own' ? helpers(() => helperOutfits('none'), undefined, SAMPLE_AGENTS.map(agent => ({ name: agent.id }))) : helpers(() => helperOutfits(o.id), () => helperAvatars().map(modelFor)) })),
        cfg => cfg.subagents.outfitMode,
        (cfg, id) => { cfg.subagents.outfitMode = id },
      ),
      onlyIf(isOwn, block('Let agents choose', 'To let agents pick their own hair, clothes and mood, add this address to the MCP servers of T3 Code. Until an agent picks, it gets a random look.', el('dl', { className: 't3bc-ns-paths' }, [el('dt', { text: 'Address' }), el('dd', {}, [el('code', { text: `${page.bridgeUrl}/mcp` })])]))),
      unlessOwn(block('Places', 'Pick a place to change what that helper wears.', el('div', { className: 't3bc-ns-block' }, [tileGrid(places, 's', { 'aria-label': 'Places' }), editor]))),
    ]),
    section('Squads', [
      tileGrid(
        squads.map(crew =>
          controls.tile({
            label: crew.name,
            picture: helpers(() => crew.minis || [{}, {}, {}, {}, {}], () => helperAvatars().map(modelFor)),
            isOn: cfg => wearsSquad(cfg, crew),
            onPick: () =>
              controls.commit(cfg => {
                applySquad(cfg, crew.id ? crew : null)
                cfg.subagents.outfitMode = 'squad'
              }),
          }),
        ),
        'l',
        { 'aria-label': 'Squads' },
      ),
    ], 'Dresses all five places at once. The lead keeps his own outfit.'),
  ])
}
