const isDev = import.meta.env.DEV

export const logger = {
  log: (...args) => isDev && console.log('[RestroSync]', ...args),
  warn: (...args) => isDev && console.warn('[RestroSync]', ...args),
  error: (...args) => console.error('[RestroSync]', ...args),
}
