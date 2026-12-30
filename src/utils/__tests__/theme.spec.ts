import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { createApp } from 'vue'
import { Dark, Quasar } from 'quasar'
import { initTheme, THEME_STORAGE_KEY, toggleTheme } from '../theme'

const browser = { matches: true }

describe('theme', () => {
  beforeAll(() => {
    vi.stubGlobal('matchMedia', () => ({
      get matches() {
        return browser.matches
      },
      addListener: vi.fn<() => void>(),
      removeListener: vi.fn<() => void>(),
    }))
    createApp({}).use(Quasar)
  })
  afterEach(() => localStorage.clear())

  it.each([null, 'invalide'])('suit le navigateur si le choix mémorisé vaut %s', (stored) => {
    if (stored) localStorage.setItem(THEME_STORAGE_KEY, stored)
    initTheme()
    expect(Dark.mode).toBe('auto')
    expect(Dark.isActive).toBe(true)
  })

  it('mémorise la bascule et la restaure malgré le thème du navigateur', () => {
    initTheme()
    toggleTheme()
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
    initTheme()
    expect(Dark.mode).toBe(false)
    expect(document.body.classList.contains('body--light')).toBe(true)
  })
})
