import { readFileSync } from 'node:fs'

/**
 * Exact stock T3 Code Light and Dark palettes (extracted from T3 Code's built-in defaults)
 * so t3-busy-clawd preserves T3 Code's native appearance without altering unrelated colors.
 */
export const STOCK_LIGHT = {
  searchMatchBackground: '#ffde8b',
  searchMatchForeground: '#21180a',
  searchMatchActiveBackground: '#eea52b',
  searchMatchActiveForeground: '#21180a',
  canvas: '#fcfcfc',
  chrome: '#fcfcfc',
  toolbar: '#fcfcfc',
  toolbarForeground: '#27272a',
  toolbarBorder: '#e4e4e7',
  toolbarControl: '#ffffff',
  toolbarControlForeground: '#27272a',
  toolbarControlHover: '#f4f4f5',
  surface: '#ffffff',
  surfaceRaised: '#fcfcfc',
  surfaceOverlay: '#ffffff',
  text: '#27272a',
  textMuted: '#71717b',
  border: '#e4e4e7',
  input: '#d4d4d8',
  focus: '#1b4ed8',
  accent: '#1b4ed8',
  accentForeground: '#ffffff',
  secondary: '#fafafa',
  secondaryForeground: '#27272a',
  muted: '#fafafa',
  mutedForeground: '#71717b',
  placeholder: '#71717b',
  secondaryLabel: '#71717b',
  iconMuted: '#71717b',
  error: '#fb2c36',
  errorForeground: '#c10007',
  errorSurface: '#fcebec',
  warning: '#fe9a00',
  warningForeground: '#bb4d00',
  warningSurface: '#fcf4e8',
  update: '#1b4ed8',
  updateForeground: '#1b4ed8',
  updateSurface: '#e0e6f7',
  accentSurface: '#f4f4f5',
  accentSurfaceForeground: '#18181b',
  messageSurface: '#ebebed',
  messageForeground: '#27272a',
  messageAction: '#1b4ed8',
  messageActionForeground: '#ffffff',
  messageActionHover: '#3160db',
  codeBackground: '#ffffff',
  codeForeground: '#27272a',
  sidebar: '#fafafa',
  sidebarForeground: '#27272a',
  sidebarMutedForeground: '#71717b',
  sidebarControlSurface: '#f4f4f5',
  sidebarRowHover: '#fcfcfc',
  sidebarRowActive: '#ffffff',
  sidebarRowSelected: '#ffffff',
  sidebarBorder: '#e4e4e7',
  terminalBackground: '#fcfcfc',
  terminalForeground: '#27272a',
  terminalCursor: '#26384e',
  terminalSelection: '#d0d6dd',
  terminalScrollbar: '#d6d6d6',
  terminalScrollbarHover: '#bdbdbd',
}

export const STOCK_DARK = {
  searchMatchBackground: '#8c6c1f',
  searchMatchForeground: '#f5f5f5',
  searchMatchActiveBackground: '#eea52b',
  searchMatchActiveForeground: '#21180a',
  canvas: '#000000',
  chrome: '#0a0a0a',
  toolbar: '#0a0a0a',
  toolbarForeground: '#f5f5f5',
  toolbarBorder: '#191919',
  toolbarControl: '#111111',
  toolbarControlForeground: '#f5f5f5',
  toolbarControlHover: '#141414',
  surface: '#111111',
  surfaceRaised: '#111111',
  surfaceOverlay: '#111111',
  text: '#f5f5f5',
  textMuted: '#818181',
  border: '#191919',
  input: '#1e1e1e',
  focus: '#346bf1',
  accent: '#346bf1',
  accentForeground: '#ffffff',
  secondary: '#111111',
  secondaryForeground: '#f5f5f5',
  muted: '#111111',
  mutedForeground: '#818181',
  placeholder: '#818181',
  secondaryLabel: '#818181',
  iconMuted: '#818181',
  error: '#fb414a',
  errorForeground: '#ff6467',
  errorSurface: '#301214',
  warning: '#fe9a00',
  warningForeground: '#ffb900',
  warningSurface: '#312108',
  update: '#346bf1',
  updateForeground: '#51a2ff',
  updateSurface: '#121b34',
  accentSurface: '#141414',
  accentSurfaceForeground: '#f5f5f5',
  messageSurface: '#1e1e1e',
  messageForeground: '#f5f5f5',
  messageAction: '#346bf1',
  messageActionForeground: '#ffffff',
  messageActionHover: '#3061d9',
  codeBackground: '#111111',
  codeForeground: '#f5f5f5',
  sidebar: '#000000',
  sidebarForeground: '#f1f3f7',
  sidebarMutedForeground: '#a3a3a3',
  sidebarControlSurface: '#0a0a0a',
  sidebarRowHover: '#131313',
  sidebarRowActive: '#1a1b1b',
  sidebarRowSelected: '#111111',
  sidebarBorder: '#141414',
  terminalBackground: '#0a0a0a',
  terminalForeground: '#f5f5f5',
  terminalCursor: '#b4cbff',
  terminalSelection: '#343a47',
  terminalScrollbar: '#222222',
  terminalScrollbarHover: '#363636',
}

export const BUILTIN_BASES = {
  't3-code': {
    appearance: 'dark',
    colors: STOCK_DARK,
    variants: { light: STOCK_LIGHT },
    css: '',
  },
  't3-code-light': {
    appearance: 'light',
    colors: STOCK_LIGHT,
    variants: { dark: STOCK_DARK },
    css: '',
  },
  't3-chat': {
    appearance: 'dark',
    canvas: '#241826',
    accent: '#a23b68',
    variants: {
      light: {
        canvas: '#fbf6fa',
        accent: '#c43e7b',
      },
    },
    css: '',
  },
  grove: {
    appearance: 'dark',
    canvas: '#1b2621',
    accent: '#6cc997',
    variants: {
      light: {
        canvas: '#f4f8f5',
        accent: '#287a52',
      },
    },
    css: '',
  },
  ocean: {
    appearance: 'dark',
    canvas: '#161f29',
    accent: '#69b0f2',
    variants: {
      light: {
        canvas: '#f4f8fb',
        accent: '#2566b8',
      },
    },
    css: '',
  },
  ember: {
    appearance: 'dark',
    canvas: '#241c17',
    accent: '#e09a52',
    variants: {
      light: {
        canvas: '#faf7f2',
        accent: '#b85c24',
      },
    },
    css: '',
  },
  iris: {
    appearance: 'dark',
    canvas: '#1e1a28',
    accent: '#a985f5',
    variants: {
      light: {
        canvas: '#f8f6fc',
        accent: '#6d44c9',
      },
    },
    css: '',
  },
}

/**
 * Resolve either a built-in base preset name or a path to an existing T3 Code theme JSON file.
 */
export function loadBaseTheme(base = 't3-code') {
  if (Object.hasOwn(BUILTIN_BASES, base)) {
    return structuredClone(BUILTIN_BASES[base])
  }
  const parsed = JSON.parse(readFileSync(base, 'utf8'))
  if (!parsed || typeof parsed !== 'object') {
    throw new Error(`Invalid base theme file: ${base}`)
  }
  return {
    appearance: parsed.appearance === 'light' ? 'light' : 'dark',
    ...(parsed.canvas ? { canvas: parsed.canvas } : {}),
    ...(parsed.accent ? { accent: parsed.accent } : {}),
    ...(parsed.colors ? { colors: parsed.colors } : {}),
    ...(parsed.variants ? { variants: parsed.variants } : {}),
    css: typeof parsed.css === 'string' ? parsed.css : '',
  }
}
