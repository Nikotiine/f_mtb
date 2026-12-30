import { Dark } from 'quasar'

export const THEME_STORAGE_KEY = 'theme'

// Sans choix mémorisé, Quasar suit le thème du navigateur, y compris ses changements.
export function initTheme() {
  let stored: string | null = null
  try {
    stored = localStorage.getItem(THEME_STORAGE_KEY)
  } catch {
    // Stockage indisponible (navigation privée, politique du navigateur).
  }
  Dark.set(stored === 'dark' ? true : stored === 'light' ? false : 'auto')
}

export function toggleTheme() {
  const dark = !Dark.isActive
  Dark.set(dark)
  try {
    localStorage.setItem(THEME_STORAGE_KEY, dark ? 'dark' : 'light')
  } catch {
    // Le choix reste valable pour la session en cours.
  }
}
